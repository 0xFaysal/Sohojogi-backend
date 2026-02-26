-- Migration 025: Drop block_lists table
-- block_lists was intended for user-to-user social blocking but was never implemented.
-- No routes, services, or controllers reference it.

DROP TABLE IF EXISTS block_lists;
