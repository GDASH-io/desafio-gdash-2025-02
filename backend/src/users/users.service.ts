import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { User } from './users.schema'
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private model: Model<User>) {}

  async ensureDefaultAdmin() {
    const email = process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com'
    const password = process.env.DEFAULT_ADMIN_PASSWORD || '123456'
    const exists = await this.model.findOne({ email })
    if (!exists) {
      const passwordHash = await bcrypt.hash(password, 10)
      await this.model.create({ email, passwordHash, role: 'admin' })
    }
  }

  async create(email: string, password: string, role = 'user') {
    const passwordHash = await bcrypt.hash(password, 10)
    return this.model.create({ email, passwordHash, role })
  }

  findAll() {
    return this.model.find().lean()
  }

  findById(id: string) {
    return this.model.findById(id).lean()
  }

  async update(id: string, data: Partial<{ email: string; password: string; role: string }>) {
    const update: any = {}
    if (data.email) update.email = data.email
    if (data.role) update.role = data.role
    if (data.password) update.passwordHash = await bcrypt.hash(data.password, 10)
    const res = await this.model.findByIdAndUpdate(id, update, { new: true }).lean()
    if (!res) throw new NotFoundException()
    return res
  }

  async remove(id: string) {
    const res = await this.model.findByIdAndDelete(id).lean()
    if (!res) throw new NotFoundException()
    return { deleted: true }
  }

  findByEmail(email: string) {
    return this.model.findOne({ email })
  }
}

