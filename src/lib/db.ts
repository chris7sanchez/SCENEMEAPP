import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "./firebase";
import { FormData } from "./types";

export interface OrderData extends FormData {
    userId: string;
    status: 'pending' | 'deposit_paid' | 'paid_in_full' | 'completed' | 'cancelled';
    createdAt: any;
    totalAmount: number;
    depositAmount: number;
    remainingAmount: number;
    paymentMethod: string;
}

// La web todavía no cobra: un pedido es una solicitud, sin nada pagado.
export const createOrder = async (formData: FormData, totalAmount: number) => {
    const user = auth?.currentUser;
    if (!user) throw new Error("User not authenticated");

    const orderData = {
        ...formData,
        userId: user.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
        totalAmount: totalAmount,
        depositAmount: 0,
        remainingAmount: totalAmount,
        paymentMethod: 'sin_cobro',
        // Sanitize undefined values to null for Firestore
        shootDates: formData.shootDates?.map(d => d.toISOString()) || [],
        preferredMonths: formData.preferredMonths || []
    };

    if (!db) throw new Error("Sin base de datos");

    try {
        const docRef = await addDoc(collection(db, "orders"), orderData);
        console.log("Order written with ID: ", docRef.id);
        return docRef.id;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
};
