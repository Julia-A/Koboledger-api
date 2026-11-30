CREATE TABLE transactions (
    reference UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_wallet_id VARCHAR(50) REFERENCES wallets(id),
    recipient_wallet_id VARCHAR(50) REFERENCES wallets(id),
    transaction_type VARCHAR(20) NOT NULL,
    amount BIGINT NOT NULL CHECK (amount > 0),
    currency VARCHAR(3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        (transaction_type = 'funding'
            AND sender_wallet_id IS NULL
            AND recipient_wallet_id IS NOT NULL)

        OR

        (transaction_type = 'withdrawal'
            AND sender_wallet_id IS NOT NULL
            AND recipient_wallet_id IS NULL)

        OR

        (transaction_type = 'transfer'
            AND sender_wallet_id IS NOT NULL
            AND recipient_wallet_id IS NOT NULL
            AND sender_wallet_id <> recipient_wallet_id)
    )
);

CREATE INDEX idx_transactions_sender
ON transactions(sender_wallet_id, created_at DESC);

CREATE INDEX idx_transactions_recipient
ON transactions(recipient_wallet_id, created_at DESC);
