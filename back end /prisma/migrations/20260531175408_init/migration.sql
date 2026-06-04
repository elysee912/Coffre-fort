-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `role` ENUM('admin', 'doctor', 'patient') NOT NULL DEFAULT 'doctor',
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `medecinId` INTEGER NULL,
    `patientId` INTEGER NULL,

    UNIQUE INDEX `User_username_key`(`username`),
    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_medecinId_key`(`medecinId`),
    UNIQUE INDEX `User_patientId_key`(`patientId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Patient` (
    `id_patient` INTEGER NOT NULL AUTO_INCREMENT,
    `nom` VARCHAR(191) NOT NULL,
    `prenom` VARCHAR(191) NOT NULL,
    `date_naissance` DATETIME(3) NULL,
    `email` VARCHAR(191) NULL,
    `adresse` TEXT NULL,
    `numero_telephone` VARCHAR(191) NULL,
    `code_acces` VARCHAR(191) NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Patient_code_acces_key`(`code_acces`),
    PRIMARY KEY (`id_patient`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DossierMedical` (
    `id_dossier` INTEGER NOT NULL AUTO_INCREMENT,
    `date_creation` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `antecedent` TEXT NULL,
    `allergies` TEXT NULL,
    `observation` TEXT NULL,
    `id_patient` INTEGER NOT NULL,

    UNIQUE INDEX `DossierMedical_id_patient_key`(`id_patient`),
    PRIMARY KEY (`id_dossier`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VersionDossier` (
    `id_version` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `contenu` TEXT NOT NULL,
    `id_dossier` INTEGER NOT NULL,
    `id_patient` INTEGER NOT NULL,

    PRIMARY KEY (`id_version`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Hospitalisation` (
    `id_hospitalisation` INTEGER NOT NULL AUTO_INCREMENT,
    `date_entree` DATETIME(3) NOT NULL,
    `date_sortie` DATETIME(3) NULL,
    `motif` TEXT NULL,
    `id_dossier` INTEGER NOT NULL,

    PRIMARY KEY (`id_hospitalisation`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Consultation` (
    `id_consultation` INTEGER NOT NULL AUTO_INCREMENT,
    `date_consultation` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diagnostic` TEXT NULL,
    `remarques` TEXT NULL,
    `id_dossier` INTEGER NOT NULL,
    `id_medecin` INTEGER NOT NULL,

    PRIMARY KEY (`id_consultation`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ordonnance` (
    `id_ordonnance` INTEGER NOT NULL AUTO_INCREMENT,
    `date_ordonnance` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `contenu` TEXT NULL,
    `id_consultation` INTEGER NOT NULL,

    PRIMARY KEY (`id_ordonnance`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Examen` (
    `id_examen` INTEGER NOT NULL AUTO_INCREMENT,
    `type_examen` VARCHAR(191) NULL,
    `date_examen` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `resultats` TEXT NULL,
    `id_consultation` INTEGER NOT NULL,
    `id_medecin` INTEGER NOT NULL,

    PRIMARY KEY (`id_examen`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Medecin` (
    `id_medecin` INTEGER NOT NULL AUTO_INCREMENT,
    `nom` VARCHAR(191) NOT NULL,
    `prenom` VARCHAR(191) NOT NULL,
    `specialite` VARCHAR(191) NULL,
    `telephone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,

    PRIMARY KEY (`id_medecin`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HistoriqueDossier` (
    `id_historique` INTEGER NOT NULL AUTO_INCREMENT,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `type` VARCHAR(191) NULL,
    `ancienne_valeur` TEXT NULL,
    `nouvelle_valeur` TEXT NULL,
    `id_dossier` INTEGER NOT NULL,
    `id_consultation` INTEGER NULL,

    PRIMARY KEY (`id_historique`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Document` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('ANALYSE', 'RADIOLOGIE', 'ORDONNANCE', 'COMPTE_RENDU', 'CERTIFICAT', 'AUTRE') NOT NULL DEFAULT 'AUTRE',
    `mimeType` VARCHAR(191) NOT NULL,
    `sizeBytes` INTEGER NOT NULL,
    `storagePath` VARCHAR(191) NOT NULL,
    `iv` VARCHAR(191) NOT NULL,
    `authTag` VARCHAR(191) NOT NULL,
    `encrypted` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `patientId` INTEGER NULL,
    `uploadedById` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `action` VARCHAR(191) NOT NULL,
    `resource` VARCHAR(191) NULL,
    `ip` VARCHAR(191) NULL,
    `status` ENUM('success', 'failure') NOT NULL DEFAULT 'success',
    `details` TEXT NULL,
    `userId` VARCHAR(191) NULL,
    `userLabel` VARCHAR(191) NULL,

    INDEX `AuditLog_date_idx`(`date`),
    INDEX `AuditLog_action_idx`(`action`),
    INDEX `AuditLog_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SystemAlert` (
    `id` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `level` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `message` TEXT NULL,
    `resolved` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PatientMedecin` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_PatientMedecin_AB_unique`(`A`, `B`),
    INDEX `_PatientMedecin_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_medecinId_fkey` FOREIGN KEY (`medecinId`) REFERENCES `Medecin`(`id_medecin`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_patientId_fkey` FOREIGN KEY (`patientId`) REFERENCES `Patient`(`id_patient`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DossierMedical` ADD CONSTRAINT `DossierMedical_id_patient_fkey` FOREIGN KEY (`id_patient`) REFERENCES `Patient`(`id_patient`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VersionDossier` ADD CONSTRAINT `VersionDossier_id_dossier_fkey` FOREIGN KEY (`id_dossier`) REFERENCES `DossierMedical`(`id_dossier`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VersionDossier` ADD CONSTRAINT `VersionDossier_id_patient_fkey` FOREIGN KEY (`id_patient`) REFERENCES `Patient`(`id_patient`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Hospitalisation` ADD CONSTRAINT `Hospitalisation_id_dossier_fkey` FOREIGN KEY (`id_dossier`) REFERENCES `DossierMedical`(`id_dossier`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Consultation` ADD CONSTRAINT `Consultation_id_dossier_fkey` FOREIGN KEY (`id_dossier`) REFERENCES `DossierMedical`(`id_dossier`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Consultation` ADD CONSTRAINT `Consultation_id_medecin_fkey` FOREIGN KEY (`id_medecin`) REFERENCES `Medecin`(`id_medecin`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ordonnance` ADD CONSTRAINT `Ordonnance_id_consultation_fkey` FOREIGN KEY (`id_consultation`) REFERENCES `Consultation`(`id_consultation`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Examen` ADD CONSTRAINT `Examen_id_consultation_fkey` FOREIGN KEY (`id_consultation`) REFERENCES `Consultation`(`id_consultation`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Examen` ADD CONSTRAINT `Examen_id_medecin_fkey` FOREIGN KEY (`id_medecin`) REFERENCES `Medecin`(`id_medecin`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HistoriqueDossier` ADD CONSTRAINT `HistoriqueDossier_id_dossier_fkey` FOREIGN KEY (`id_dossier`) REFERENCES `DossierMedical`(`id_dossier`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HistoriqueDossier` ADD CONSTRAINT `HistoriqueDossier_id_consultation_fkey` FOREIGN KEY (`id_consultation`) REFERENCES `Consultation`(`id_consultation`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Document` ADD CONSTRAINT `Document_patientId_fkey` FOREIGN KEY (`patientId`) REFERENCES `Patient`(`id_patient`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Document` ADD CONSTRAINT `Document_uploadedById_fkey` FOREIGN KEY (`uploadedById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PatientMedecin` ADD CONSTRAINT `_PatientMedecin_A_fkey` FOREIGN KEY (`A`) REFERENCES `Medecin`(`id_medecin`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PatientMedecin` ADD CONSTRAINT `_PatientMedecin_B_fkey` FOREIGN KEY (`B`) REFERENCES `Patient`(`id_patient`) ON DELETE CASCADE ON UPDATE CASCADE;
