import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MarketplaceIntelligenceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * High level marketplace overview metrics for platform administrators.
   */
  async getOverview() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const [
      activeListingsCount,
      totalInquiriesCount,
      totalBookingsCount,
      totalSearchesCount,
      fraudAlertsCount,
      reputationSnapshots,
      qualitySnapshots,
      recentBookings,
    ] = await Promise.all([
      this.prisma.property.count({ where: { status: 'APPROVED', isAvailable: true } }),
      this.prisma.inquiry.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.booking.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.searchQueryLog
        .count({ where: { createdAt: { gte: thirtyDaysAgo } } })
        .catch(() => 0),
      this.prisma.riskAssessment.count({
        where: { riskLevel: { in: ['HIGH', 'CRITICAL'] }, isResolved: false },
      }),
      this.prisma.landlordReputationSnapshot.findMany({
        take: 50,
        orderBy: { snapshotDate: 'desc' },
        select: { responseRatePercent: true, averageResponseTimeMinutes: true },
      }),
      this.prisma.propertyQualitySnapshot
        .findMany({
          take: 100,
          orderBy: { snapshotDate: 'desc' },
          select: { overallQualityScore: true },
        })
        .catch(() => [] as Array<{ overallQualityScore: unknown }>),
      this.prisma.booking
        .findMany({
          where: { createdAt: { gte: sixtyDaysAgo } },
          take: 50,
          select: { createdAt: true, inquiry: { select: { createdAt: true } } },
        })
        .catch(() => []),
    ]);

    // Conversions (0 when zero volume rather than fabricating synthetic baselines)
    const searchToInquiryRate =
      totalSearchesCount > 0
        ? Number(((totalInquiriesCount / totalSearchesCount) * 100).toFixed(2))
        : 0;
    const inquiryToBookingRate =
      totalInquiriesCount > 0
        ? Number(((totalBookingsCount / totalInquiriesCount) * 100).toFixed(2))
        : 0;

    let avgResponseRate = 0;
    let avgResponseHours = 0;
    if (reputationSnapshots.length > 0) {
      const sum = reputationSnapshots.reduce((acc, r) => acc + Number(r.responseRatePercent), 0);
      avgResponseRate = Number((sum / reputationSnapshots.length).toFixed(1));
      const mins = reputationSnapshots.reduce(
        (acc, r) => acc + Number(r.averageResponseTimeMinutes || 0),
        0,
      );
      avgResponseHours = Number((mins / reputationSnapshots.length / 60).toFixed(2));
    }

    let listingQualityScoreAverage = 0;
    if (qualitySnapshots.length > 0) {
      const qSum = qualitySnapshots.reduce((acc, q) => acc + Number(q.overallQualityScore || 0), 0);
      listingQualityScoreAverage = Number((qSum / qualitySnapshots.length).toFixed(1));
    }

    let avgDaysToBooking = 0;
    const pairedBookings = recentBookings.filter((b) => b.inquiry?.createdAt);
    if (pairedBookings.length > 0) {
      const daysSum = pairedBookings.reduce((acc, b) => {
        const diffMs = Math.max(
          0,
          b.createdAt.getTime() - (b.inquiry?.createdAt.getTime() || b.createdAt.getTime()),
        );
        return acc + diffMs / 86400000;
      }, 0);
      avgDaysToBooking = Number((daysSum / pairedBookings.length).toFixed(1));
    }

    // Supply-demand ratio: Active listings per inquiry
    const supplyDemandRatio =
      totalInquiriesCount > 0 ? Number((activeListingsCount / totalInquiriesCount).toFixed(2)) : 0;

    // Demand Index (0-100 scale computed strictly from real inquiry count)
    const demandIndex =
      totalInquiriesCount > 0
        ? Math.min(100, Math.round(Math.log10(totalInquiriesCount + 10) * 35))
        : 0;

    return {
      overallDemandIndex: demandIndex,
      supplyDemandRatio,
      avgDaysToInquiry: avgResponseHours > 0 ? Number((avgResponseHours / 24).toFixed(2)) : 0,
      avgDaysToBooking,
      searchToInquiryConversionRate: searchToInquiryRate,
      inquiryToBookingConversionRate: inquiryToBookingRate,
      averageLandlordResponseRate: avgResponseRate,
      listingQualityScoreAverage,
      fraudAlertsCount,
      activeSupply: activeListingsCount,
      inquiryVolume30Days: totalInquiriesCount,
      bookingsVolume30Days: totalBookingsCount,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Locality-specific supply vs demand intelligence.
   */
  async getLocalityIntelligence() {
    const localities = await this.prisma.locality.findMany({
      where: { isActive: true },
      include: {
        properties: {
          where: { status: 'APPROVED', isAvailable: true },
          select: { id: true, monthlyRentPkr: true },
        },
      },
    });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const results = await Promise.all(
      localities.map(async (loc) => {
        const activeCount = loc.properties.length;
        const inquiriesCount = await this.prisma.inquiry.count({
          where: {
            property: { localityId: loc.id },
            createdAt: { gte: thirtyDaysAgo },
          },
        });

        // Median rent in locality
        const rents = loc.properties.map((p) => Number(p.monthlyRentPkr)).sort((a, b) => a - b);
        let medianRent = 0;
        if (rents.length > 0) {
          const mid = Math.floor(rents.length / 2);
          const valMid = rents[mid] ?? 0;
          const valPrev = rents[mid - 1] ?? valMid;
          medianRent = rents.length % 2 !== 0 ? valMid : Math.round((valPrev + valMid) / 2);
        }

        const demandIndex = Math.min(100, Math.round(inquiriesCount * 4.2 + activeCount * 1.5));
        const supplyDemandRatio = Number((activeCount / Math.max(inquiriesCount, 1)).toFixed(2));

        const previous30DaysInquiries = await this.prisma.inquiry.count({
          where: {
            property: { localityId: loc.id },
            createdAt: {
              gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
              lt: thirtyDaysAgo,
            },
          },
        });
        const growthTrendPercentage =
          previous30DaysInquiries > 0
            ? Number(
                (
                  ((inquiriesCount - previous30DaysInquiries) / previous30DaysInquiries) *
                  100
                ).toFixed(1),
              )
            : 0;

        return {
          localityId: loc.id,
          localityName: loc.name,
          demandIndex,
          activeListingsCount: activeCount,
          inquiryVolume30Days: inquiriesCount,
          medianRentPkr: medianRent,
          supplyDemandRatio,
          growthTrendPercentage,
        };
      }),
    );

    // Sort by highest demand first
    results.sort((a, b) => b.demandIndex - a.demandIndex);
    return results;
  }

  /**
   * Fraud rate trends and resolution metrics.
   */
  async getFraudTrends() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const recentAssessments = await this.prisma.riskAssessment.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      orderBy: { createdAt: 'asc' },
    });

    // Group by date (YYYY-MM-DD)
    const grouped = new Map<
      string,
      { flagged: number; resolved: number; blocked: number; critical: number }
    >();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      grouped.set(d, { flagged: 0, resolved: 0, blocked: 0, critical: 0 });
    }

    for (const item of recentAssessments) {
      const dateKey = item.createdAt.toISOString().slice(0, 10);
      const entry = grouped.get(dateKey);
      if (entry) {
        if (item.riskLevel === 'HIGH' || item.riskLevel === 'CRITICAL') entry.flagged++;
        if (item.riskLevel === 'CRITICAL') entry.critical++;
        if (item.isResolved) entry.resolved++;
        if (item.decision.includes('RESTRICT') || item.decision.includes('BLOCK')) entry.blocked++;
      }
    }

    return Array.from(grouped.entries()).map(([date, stats]) => ({
      date,
      flaggedCount: stats.flagged,
      resolvedCount: stats.resolved,
      blockedCount: stats.blocked,
      criticalRiskCount: stats.critical,
    }));
  }
}
