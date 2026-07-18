-- Database Schema for Twilio WhatsApp Message Tracking

CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id VARCHAR(100) PRIMARY KEY,                             -- Twilio Message SID (e.g., SMxxxxxxxx...)
    user_id VARCHAR(50) NOT NULL,                           -- Customer User ID
    phone_number VARCHAR(20) NOT NULL,                      -- Recipient Phone Number
    message_type VARCHAR(50) NOT NULL,                      -- 'order_placed' | 'order_delivered' | 'deals'
    status VARCHAR(50) NOT NULL,                            -- 'queued' | 'failed' | 'sent' | 'delivered' | 'read'
    error_message TEXT DEFAULT NULL,                        -- Twilio Error details if delivery fails
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index to optimize querying delivery history for a user
CREATE INDEX IF NOT EXISTS idx_whatsapp_user ON whatsapp_messages(user_id);
