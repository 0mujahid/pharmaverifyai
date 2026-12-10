CREATE DATABASE IF NOT EXISTS pharmaverify
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE pharmaverify;

CREATE TABLE users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NULL UNIQUE,
    phone VARCHAR(20) NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('consumer', 'pharmacist', 'manufacturer', 'regulator', 'admin')
        NOT NULL DEFAULT 'consumer',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    password_changed_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash BINARY(32) NOT NULL UNIQUE,
    expires_at TIMESTAMP(6) NOT NULL,
    used_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_reset_token_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_reset_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS verification_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    image_name VARCHAR(255) NOT NULL,
    batch_number VARCHAR(120) NULL,
    status ENUM('AUTHENTIC', 'COUNTERFEIT') NOT NULL,
    label_1_score DECIMAL(8,7) NOT NULL,
    authentic_probability DECIMAL(8,7) NOT NULL,
    counterfeit_probability DECIMAL(8,7) NOT NULL,
    threshold_value DECIMAL(4,3) NOT NULL DEFAULT 0.500,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_verification_created (created_at),
    INDEX idx_verification_status (status),
    INDEX idx_verification_user_created (user_id, created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS incident_reports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    reporter_user_id BIGINT UNSIGNED NOT NULL,
    verification_log_id BIGINT UNSIGNED NULL,
    location VARCHAR(180) NOT NULL,
    notes TEXT NOT NULL,
    image_name VARCHAR(255) NULL,
    batch_number VARCHAR(120) NULL,
    model_status ENUM('AUTHENTIC', 'COUNTERFEIT') NULL,
    model_confidence DECIMAL(8,7) NULL,
    review_status ENUM('open', 'reviewing', 'resolved', 'dismissed') NOT NULL DEFAULT 'open',
    review_notes TEXT NULL,
    reviewed_by BIGINT UNSIGNED NULL,
    reviewed_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_incident_reporter FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_incident_scan FOREIGN KEY (verification_log_id) REFERENCES verification_logs(id) ON DELETE SET NULL,
    CONSTRAINT fk_incident_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_incident_reporter_created (reporter_user_id, created_at),
    INDEX idx_incident_review_created (review_status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
