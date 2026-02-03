'use server'

import { z } from 'zod';
import dbConnect from '@/lib/db';
import User from '@/lib/models/user';
import bcrypt from 'bcryptjs';

const RegisterSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
});

export async function registerUser(data: z.infer<typeof RegisterSchema>) {
    const result = RegisterSchema.safeParse(data);

    if (!result.success) {
        return { error: 'Invalid input data' };
    }

    const { name, email, password } = result.data;

    try {
        await dbConnect();

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return { error: 'Email already in use' };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            password: hashedPassword,
        });

        return { success: true };
    } catch (error) {
        console.error('Registration error:', error);
        return { error: 'Something went wrong during registration' };
    }
}
