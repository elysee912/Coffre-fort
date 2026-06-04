import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

async function main() {
  console.log('Seed → utilisateurs, médecins, patients de démo');

  const adminHash = await bcrypt.hash('Admin123!', 10);
  const docHash = await bcrypt.hash('Doctor123!', 10);
  const patHash = await bcrypt.hash('Patient123!', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', email: 'admin@coffrefort.fr', name: 'Administrateur', role: 'admin', passwordHash: adminHash },
  });

  const drLaurent = await prisma.medecin.upsert({
    where: { id_medecin: 1 },
    update: {},
    create: { nom: 'Laurent', prenom: 'Sophie', specialite: 'Cardiologie', email: 'sophie.laurent@coffrefort.fr' },
  });

  await prisma.user.upsert({
    where: { username: 'dr.laurent' },
    update: {},
    create: { username: 'dr.laurent', email: 'sophie.laurent@coffrefort.fr', name: 'Dr. Sophie Laurent', role: 'doctor', passwordHash: docHash, medecinId: drLaurent.id_medecin },
  });

  const jean = await prisma.patient.upsert({
    where: { id_patient: 1 },
    update: {},
    create: {
      nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@example.com',
      numero_telephone: '+33 6 12 34 56 78', code_acces: 'PAT-2024-001',
      dossier_medical: { create: { antecedent: 'Hypertension', allergies: 'Pénicilline' } },
    },
  });

  await prisma.user.upsert({
    where: { username: 'jean.dupont' },
    update: {},
    create: { username: 'jean.dupont', email: 'jean.dupont@example.com', name: 'Jean Dupont', role: 'patient', passwordHash: patHash, patientId: jean.id_patient },
  });

  console.log('✓ Seed terminé. Comptes : admin/Admin123! · dr.laurent/Doctor123! · jean.dupont/Patient123!');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
