-- =====================================================
-- 02 - Catalogue : catégories et matériel haut de gamme (Membre 2)
-- =====================================================

CREATE TABLE "Categories" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL UNIQUE,
    "description" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Equipments" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "brand" VARCHAR(255),
    "description" TEXT,
    -- nom du fichier photo, rangé dans frontend/public/images
    "image" VARCHAR(255),
    -- prix de location par jour, en euros
    "dailyPrice" INTEGER NOT NULL DEFAULT 0 CHECK ("dailyPrice" >= 0),
    "status" VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE' CHECK ("status" IN ('AVAILABLE', 'MAINTENANCE', 'RETIRED')),
    -- RESTRICT : impossible de supprimer une catégorie encore utilisée
    "categoryId" UUID NOT NULL REFERENCES "Categories" ("id") ON DELETE RESTRICT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO "Categories" ("name", "description") VALUES
('Stations IA NVIDIA', 'Supercalculateurs de bureau et stations GPU pour entraîner et faire tourner des modèles d''IA'),
('Mac', 'Mac Pro, Mac Studio et MacBook Pro dans leurs configurations les plus puissantes'),
('Écrans de référence', 'Moniteurs 5K, 6K et 8K calibrés pour l''étalonnage, la photo et le HDR'),
('Stations de travail mobiles', 'Portables professionnels Dell Pro Max, Alienware et Razer avec GPU NVIDIA RTX PRO'),
('Caméras cinéma', 'Caméras de tournage utilisées sur les films et les séries');

-- Le matériel : on retrouve l'id de la catégorie grâce à son nom
INSERT INTO "Equipments" ("name", "brand", "description", "image", "dailyPrice", "status", "categoryId")
SELECT item.name, item.brand, item.description, item.image, item.price, item.status, c."id"
FROM (VALUES
    ('Stations IA NVIDIA', 'NVIDIA DGX Station GB300', 'NVIDIA', 'Superpuce Grace Blackwell Ultra, 784 Go de mémoire unifiée : un supercalculateur IA sous le bureau.', 'nvidia-dgx-station-gb300.jpg', 1500, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'NVIDIA DGX Spark', 'NVIDIA', 'Superpuce GB10 Grace Blackwell, 128 Go de mémoire unifiée, 1 pétaflop d''IA dans un boîtier compact.', 'nvidia-dgx-spark.jpg', 180, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'Dell Pro Max GB300', 'Dell', 'Station IA Dell avec superpuce NVIDIA GB300 : entraînement de grands modèles en local.', 'dell-pro-max-gb300.jpg', 1400, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'Station IA 4x RTX PRO 6000 Blackwell', 'NVIDIA', 'Tour Threadripper PRO, 4 GPU RTX PRO 6000 Blackwell (384 Go de VRAM au total), 1 To de RAM.', 'station-ia-4x-rtx-pro-6000.jpg', 950, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'Dell Precision 7960 RTX PRO 6000', 'Dell', 'Xeon W 56 cœurs, 512 Go de RAM ECC, NVIDIA RTX PRO 6000 Blackwell 96 Go.', 'dell-precision-7960.jpg', 420, 'MAINTENANCE'),
    ('Mac', 'Mac Pro M2 Ultra', 'Apple', 'Puce M2 Ultra 24 cœurs, 192 Go de mémoire unifiée, 8 To SSD, emplacements PCIe.', 'mac-pro-m2-ultra.jpg', 320, 'AVAILABLE'),
    ('Mac', 'Mac Studio M3 Ultra', 'Apple', 'Puce M3 Ultra 32 cœurs, 512 Go de mémoire unifiée, 16 To SSD : fait tourner des LLM de plus de 600 milliards de paramètres.', 'mac-studio-m3-ultra.jpg', 350, 'AVAILABLE'),
    ('Mac', 'MacBook Pro 16" M4 Max', 'Apple', 'Puce M4 Max 16 cœurs, 128 Go de mémoire unifiée, 8 To, écran Liquid Retina XDR nano-texture.', 'macbook-pro-16-m4-max.jpg', 190, 'AVAILABLE'),
    ('Mac', 'MacBook Pro 14" M4 Max', 'Apple', 'Puce M4 Max 16 cœurs, 64 Go de mémoire unifiée, 4 To, compact et ultra-puissant.', 'macbook-pro-14-m4-max.jpg', 150, 'AVAILABLE'),
    ('Écrans de référence', 'Apple Pro Display XDR nano-texture', 'Apple', 'Écran 32" 6K Retina, 1600 nits en HDR, verre nano-texture anti-reflets, pied Pro Stand.', 'apple-pro-display-xdr.jpg', 160, 'AVAILABLE'),
    ('Écrans de référence', 'Sony BVM-HX3110', 'Sony', 'Moniteur de référence broadcast 31" 4K HDR 4000 nits, utilisé pour l''étalonnage des films.', 'sony-bvm-hx3110.jpg', 600, 'AVAILABLE'),
    ('Écrans de référence', 'EIZO ColorEdge CG3100X', 'EIZO', 'Écran 31" 4K HDR avec sonde de calibration intégrée, couverture 99 % DCI-P3.', 'eizo-coloredge-cg3100x.jpg', 140, 'AVAILABLE'),
    ('Écrans de référence', 'Dell UltraSharp 32" 6K (U3224KB)', 'Dell', 'Écran 6K IPS Black, webcam 4K intégrée, Thunderbolt 4 140 W.', 'dell-ultrasharp-32-6k.jpg', 70, 'AVAILABLE'),
    ('Écrans de référence', 'Dell UltraSharp 40" 5K2K incurvé (U4025QW)', 'Dell', 'Écran ultra-large 5120 x 2160, 120 Hz, Thunderbolt 4 : idéal pour le montage multi-pistes.', 'dell-ultrasharp-40.jpg', 80, 'AVAILABLE'),
    ('Écrans de référence', 'ASUS ProArt PA32UCDM', 'ASUS', 'Écran 32" 4K QD-OLED 240 Hz, calibré en usine, Dolby Vision.', 'asus-proart-pa32ucdm.jpg', 90, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 18 Plus', 'Dell', 'Portable 18" avec NVIDIA RTX PRO 5000 Blackwell 24 Go, 256 Go de RAM : 3D et IA en déplacement.', 'dell-pro-max-18-plus.jpg', 210, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Alienware 18 Area-51', 'Dell', 'Portable 18" 300 Hz, Core Ultra 9 275HX, GeForce RTX 5090 24 Go, 64 Go de RAM.', 'alienware-18-area-51.jpg', 170, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Razer Blade 18', 'Razer', 'Portable 18" 4K 200 Hz, GeForce RTX 5090, châssis aluminium usiné.', 'razer-blade-18.jpg', 160, 'AVAILABLE'),
    ('Caméras cinéma', 'ARRI Alexa 35', 'ARRI', 'Caméra cinéma 4.6K Super 35, 17 stops de dynamique : le standard des longs-métrages.', 'arri-alexa-35.jpg', 1800, 'AVAILABLE'),
    ('Caméras cinéma', 'RED V-Raptor [X] 8K VV', 'RED', 'Caméra 8K plein format à obturateur global, enregistrement REDCODE RAW.', 'red-v-raptor-x.jpg', 1100, 'AVAILABLE'),
    ('Caméras cinéma', 'Sony Venice 2 8K', 'Sony', 'Caméra cinéma plein format 8.6K, double ISO, filtres ND intégrés.', 'sony-venice-2.jpg', 1500, 'AVAILABLE'),
    ('Caméras cinéma', 'Sony Burano', 'Sony', 'Caméra cinéma 8K compacte avec stabilisation intégrée, pensée pour les petites équipes.', 'sony-burano.jpg', 650, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 16 Premium', 'Dell', 'Portable 16" OLED tandem 4K, NVIDIA RTX PRO 5000 Blackwell, 128 Go de RAM, châssis aluminium.', 'dell-pro-max-16-premium.jpg', 230, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 16 Plus', 'Dell', 'Station mobile 16" avec NVIDIA RTX PRO 5000 Blackwell 24 Go et 256 Go de RAM CAMM2 : rendu 3D et IA.', 'dell-pro-max-16-plus.jpg', 220, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 14 Premium', 'Dell', 'Ultraportable pro 14" OLED, Intel Core Ultra 9, NVIDIA RTX PRO 2000 Blackwell, 1,6 kg.', 'dell-pro-max-14-premium.jpg', 150, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 16', 'Dell', 'Station mobile 16" Core Ultra 9, NVIDIA RTX PRO 3000 Blackwell, 64 Go de RAM.', 'dell-pro-max-16.jpg', 140, 'AVAILABLE'),
    ('Stations de travail mobiles', 'Dell Pro Max 14', 'Dell', 'Station mobile compacte 14", Core Ultra 7, NVIDIA RTX PRO 1000 Blackwell, 32 Go de RAM.', 'dell-pro-max-14.jpg', 110, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'Dell Pro Max avec GB10', 'Dell', 'Mini station IA avec superpuce NVIDIA GB10 Grace Blackwell, 128 Go de mémoire unifiée, 4 To SSD.', 'dell-pro-max-gb10.jpg', 190, 'AVAILABLE'),
    ('Stations IA NVIDIA', 'Dell Pro Max Tower T2', 'Dell', 'Tour Core Ultra 9 285K, NVIDIA RTX PRO 6000 Blackwell 96 Go, 256 Go de RAM DDR5.', 'dell-pro-max-tower-t2.jpg', 480, 'AVAILABLE'),
    ('Écrans de référence', 'Dell UltraSharp 52" Thunderbolt Hub (U5226KW)', 'Dell', 'Écran 52" 6K incurvé 120 Hz, IPS Black, hub Thunderbolt 4 : un mur d''image pour le montage.', 'dell-ultrasharp-52.jpg', 120, 'AVAILABLE')
) AS item (category, name, brand, description, image, price, status)
JOIN "Categories" c ON c."name" = item.category;
