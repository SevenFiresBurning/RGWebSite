-- Extend the game constraint while preserving every existing score and timestamp.
CREATE TABLE arcade_scores_with_pinball (
  id TEXT PRIMARY KEY,
  game TEXT NOT NULL CHECK (game IN ('hat-rack-rhythm','ur-in-trouble','rg-pinball')),
  initials TEXT NOT NULL CHECK (length(initials) = 3),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 10000000),
  created_at INTEGER NOT NULL,
  source_hash TEXT NOT NULL
);
INSERT INTO arcade_scores_with_pinball (id,game,initials,score,created_at,source_hash)
SELECT id,game,initials,score,created_at,source_hash FROM arcade_scores;
DROP TABLE arcade_scores;
ALTER TABLE arcade_scores_with_pinball RENAME TO arcade_scores;
CREATE INDEX arcade_game_rank ON arcade_scores(game,score DESC,created_at,id);
CREATE INDEX arcade_submission_rate ON arcade_scores(source_hash,created_at);
