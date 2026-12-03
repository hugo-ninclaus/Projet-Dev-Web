-- =====================================================
-- 01 - Utilisateurs (Membre 1)
-- Ce fichier est lancé automatiquement par Postgres au
-- premier démarrage (quand la base est vide).
-- =====================================================

CREATE TABLE "Users" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "username" VARCHAR(255) NOT NULL UNIQUE,
    "password" VARCHAR(255) NOT NULL,
    "role" VARCHAR(10) NOT NULL DEFAULT 'USER' CHECK ("role" IN ('USER', 'ADMIN')),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comptes de test. Les mots de passe sont hashés avec bcrypt :
--   admin@rentek.fr / admin123
--   user@rentek.fr  / user123
INSERT INTO "Users" ("username", "password", "role") VALUES
('admin@rentek.fr', '$2b$10$Tljn/3qmwkoCY1nCoXgILuxPKCFXlEfVc207o8hGMOpBli3.zFYj.', 'ADMIN'),
('user@rentek.fr', '$2b$10$i5/Ak7cYVKevNC33MwAHvusQcO5MP/FZcQxGRgNIFu1qxCP/biwAC', 'USER');
