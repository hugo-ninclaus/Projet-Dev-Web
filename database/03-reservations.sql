-- =====================================================
-- 03 - Réservations et suivi d'usage (Membre 3)
-- =====================================================

CREATE TABLE "Reservations" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'RETURNED')),
    "comment" TEXT,
    -- CASCADE : si on supprime l'utilisateur ou le matériel, ses réservations partent aussi
    "userId" UUID NOT NULL REFERENCES "Users" ("id") ON DELETE CASCADE,
    "equipmentId" UUID NOT NULL REFERENCES "Equipments" ("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "UsageLogs" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "type" VARCHAR(10) NOT NULL CHECK ("type" IN ('PICKUP', 'RETURN')),
    "condition" VARCHAR(10) NOT NULL DEFAULT 'GOOD' CHECK ("condition" IN ('GOOD', 'DAMAGED', 'BROKEN')),
    "comment" TEXT,
    "reservationId" UUID NOT NULL REFERENCES "Reservations" ("id") ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3 réservations de démo pour user@rentek.fr (dates calculées à partir d'aujourd'hui)
INSERT INTO "Reservations" ("startDate", "endDate", "status", "comment", "userId", "equipmentId")
SELECT CURRENT_DATE + item.start_day, CURRENT_DATE + item.end_day, item.status, item.comment, u."id", e."id"
FROM (VALUES
    ('RED V-Raptor [X] 8K VV', 2, 5, 'PENDING', 'Tournage du court-métrage'),
    ('Apple Pro Display XDR nano-texture', 1, 3, 'APPROVED', 'Étalonnage du film'),
    ('Mac Studio M3 Ultra', 0, 7, 'IN_PROGRESS', 'Tests de modèles IA en local')
) AS item (equipment, start_day, end_day, status, comment)
JOIN "Equipments" e ON e."name" = item.equipment
JOIN "Users" u ON u."username" = 'user@rentek.fr';

-- Le Mac Studio est déjà sorti : on enregistre sa sortie dans le suivi
INSERT INTO "UsageLogs" ("type", "condition", "comment", "reservationId")
SELECT 'PICKUP', 'GOOD', 'Livré avec clavier et souris', r."id"
FROM "Reservations" r
JOIN "Equipments" e ON e."id" = r."equipmentId"
WHERE e."name" = 'Mac Studio M3 Ultra';
