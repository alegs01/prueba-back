import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import * as admin from 'firebase-admin';
import { CreateOrderDto } from './dto/create-order.dto';
import { BadRequestException } from '@nestjs/common';
import { VALID_PAYMENT_METHODS } from './types/payment-method';

@Injectable()
export class OrdersService {
  constructor(private readonly firebase: FirebaseService) { }

  async create(dto: CreateOrderDto) {
    if (dto.paymentMethod && !VALID_PAYMENT_METHODS.includes(dto.paymentMethod)) {
      throw new BadRequestException({
        message: `Invalid paymentMethod. Allowed: ${VALID_PAYMENT_METHODS.join(', ')}. Received: ${dto.paymentMethod}`
      });
    }
    const orderData = {
      customerId: dto.customerId || null,
      customerName: dto.customerName || '',
      customerEmail: dto.customerEmail || '',
      customer: dto.customerName || '',
      items: (dto.items || []).map(i => ({
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        price: Math.round(Number(i.price ?? 0) || 0),
      })),
      price: Math.round(Number(dto.totalAmount ?? 0) || 0),
      totalAmount: Math.round(Number(dto.totalAmount ?? 0) || 0),
      shippingAddress: dto.shippingAddress || '',
      paymentMethod: dto.paymentMethod || '',
      notes: dto.notes || dto.metadata?.notes || '',
      status: dto.status || 'pending',
      metadata: dto.metadata ? JSON.parse(JSON.stringify(dto.metadata)) : {},
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    } as any;

    const ref = await this.firebase.firestore.collection('ordenes').add(orderData);
    const snap = await ref.get();
    return { id: ref.id, ...(snap.data() || {}) };
  }

  async findAll() {
    const snap = this.firebase.firestore.collection('ordenes').orderBy('createdAt', 'desc').get();
    return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
  }

  async stats() {
    const snap = this.firebase.firestore.collection('ordenes').get();
    let total = 0;
    let completed = 0;
    let pending = 0;
    let revenue = 0;

    total = snap.size;
    snap.forEach(doc => {
      const data = doc.data() as any;
      const status = (data.status || 'pending').toString();
      const price = Math.round(Number(data.price ?? 0) || 0);
      if (status === 'completed') {
        completed += 1;
        revenue += price;
      } else if (status === 'pending') {
        pending += 1;
      }
    });

    revenue = Math.round(revenue || 0);

    return { total, completed, pending, revenue };
  }
}
