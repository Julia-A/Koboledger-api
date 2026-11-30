BEGIN;

DELETE FROM wallets
WHERE id IN ('wallet-001', 'wallet-002', 'wallet-003');

ALTER TABLE wallets
ALTER COLUMN user_id TYPE UUID
USING user_id::UUID;

ALTER TABLE wallets
ADD CONSTRAINT fk_wallet_user
FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE wallets
ADD CONSTRAINT unique_wallet_user
UNIQUE (user_id);

COMMIT;
