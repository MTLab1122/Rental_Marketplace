import { RecommendationItemDto } from '@rental-peshawar/shared-types';

export function getExplanationReasons(item: RecommendationItemDto): string[] {
  if (Array.isArray(item.reasons) && item.reasons.length > 0) {
    return item.reasons;
  }
  if (item.reasonLabel) {
    return [item.reasonLabel];
  }
  return [];
}

export function formatRecommendationSummary(item: RecommendationItemDto): string {
  const reasons = getExplanationReasons(item);
  return reasons.length > 0 ? reasons.join(' • ') : 'Matches your selected criteria';
}
