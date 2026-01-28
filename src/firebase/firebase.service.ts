import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private _db: admin.firestore.Firestore;

  onModuleInit() {
    if (!admin.apps.length) {
      let serviceAccount: any | undefined;
      try {
        const svcPathEnv = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
        const candidates: string[] = [];
        if (svcPathEnv) candidates.push(svcPathEnv);
        candidates.push(path.join(process.cwd(), 'prueba-lili-firebase-adminsdk-fbsvc-1e09eccae7.json'));

        for (const p of candidates) {
          if (!p) continue;
          const abs = path.isAbsolute(p) ? p : path.join(process.cwd(), p);
          if (fs.existsSync(abs)) {
            const raw = fs.readFileSync(abs, 'utf8');
            serviceAccount = JSON.parse(raw);
            break;
          }
        }
      } catch (e) {
        // fall through to env-based credential
        serviceAccount = undefined;
      }

      if (serviceAccount) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      } else {
        // Fallback: use individual env vars (private key must escape newlines as \n)
        const projectId = process.env.FIREBASE_PROJECT_ID;
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
        let privateKey = process.env.FIREBASE_PRIVATE_KEY;
        if (privateKey) privateKey = privateKey.replace(/\\n/g, '\n');

        admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey,
          } as any),
        });
      }
    }
    this._db = admin.firestore();
  }

  get firestore() {
    return this._db;
  }
}
