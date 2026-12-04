export { DEFAULT_ACHIEVEMENT_METRIC, DEFAULT_ACHIEVEMENT_METRIC_SLUG, ENGINE_EVENT_TYPES, ENGINE_METRICS, GRANT_AUDIT_EVENT_SLUGS, TIER_REQUEST_AUDIT_EVENT_SLUGS, isGrantAuditEventSlug, isTierRequestAuditEventSlug, } from './catalog.js';
export type { EngineEventTypeSlug, EngineMetricSlug } from './catalog.js';
export { achievementPlugin } from './plugin.js';
export { seedAchievementCatalog, seedAchievements } from './seed/index.js';
export type { AchievementSeedAchievement, AchievementSeedCatalogRow, AchievementSeedInput, AchievementSeedLocalizedText, AchievementSeedTier, } from './seed/index.js';
export { evaluateRules, evaluateRuleProgress, collectAchievementCompleteRefs, buildCatalogProgressGroups, buildUnlockRequirementLeaves, getUserProgress, loadUserProgressReviews, getMetricLeaderboard, grantAchievement, renewGrant, expireGrant, supersedeGrant, loadMetricDoc, recordEvent, recordLog, recordMetricChange, rebuildMetricBalance, rebuildMetricBalancesForUser, reconcileProgression, reconcileUserProgression, releasePendingAchievementReviews, releasePendingTierReviews, resolveCurrentTier, resolveElapsedAnchor, resolveMetricValue, resolveTierProgress, findTierRequestsForReview, reviewAchievementRequest, reviewTierRequest, submitAchievementRequest, submitTierRequest, syncTierChangedLog, syncTierProgression, syncCompositeProgression, syncProgressionFromLog, runReactions, catalogRef, transitionLogData, transitionToId, logSubject, readLogSubject, validateRuleGroup, validateRuleNode, } from './services/achievement/index.js';
export type { ResolvedTier, RuleGroup, TierLadderProgress, CatalogProgressGroup, CatalogProgressItem, UnlockRequirementLeaf, UnlockRequirementRelation, GetUserProgressInclude, UserProgressMeResponse, UserProgressReviews, UserProgressTierRequest, CatalogRef, TransitionLogData, LogSubjectRef, MetricLeaderboardResult, MetricLeaderboardRow, FindTierRequestsForReviewArgs, ReconcileProgressionArgs, ReconcileProgressionResult, ReleaseReviewGateResult, } from './services/achievement/index.js';
export type { AchievementLifecycle, BuiltInEventType, BuiltInRuleType, GrantStatus, AchievementCollectionKey, AchievementCollectionOverride, AchievementCollectionsOptions, AchievementEndpointsOptions, AchievementMetricAnchor, AchievementMetricAnchorConfig, AchievementMetricAnchorEntry, AchievementPluginOptions, AchievementRuleType, AchievementAction, AchievementActionRunArgs, AchievementReactionTrigger, AchievementScopeConfig, AchievementSubjectsOptions, AchievementUsersOptions, } from './types.js';
export { adminDescription, adminEntityDescription, adminLabel, tDescription, tEntityDescription, tLabel, } from './adminLabel.js';
export { achievementsKey, PLUGIN_ACHIEVEMENTS_I18N } from './translations/keys.js';
export { translations as achievementsTranslations } from './translations/index.js';
export { DEFAULT_COLLECTION_BASE_SLUGS, DEFAULT_COLLECTION_PREFIX, DEFAULT_ADMIN_GROUP } from './collections/slugs.js';
export { DEFAULT_ME_ENDPOINT_PATH, DEFAULT_LEADERBOARD_ENDPOINT_PATH, DEFAULT_RECONCILE_ENDPOINT_PATH, resolveSubjectCollections, resolveSubjectCollectionsFromConfig, } from './defaults.js';
export { collectionOf, slugOf } from './collections/helpers.js';
export { eachRuleLeaf } from './collections/hooks/eachRuleLeaf.js';
export { isAchievementPluginEnabled } from './enabled.js';
export { descriptionToPlaintext } from './fields/descriptionPlaintext.js';
export { plainTextToLexical } from './fields/plainTextToLexical.js';
//# sourceMappingURL=index.d.ts.map