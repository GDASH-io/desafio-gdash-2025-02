import { useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { UserPlus, Edit, Trash2 } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface User {
    _id: string;
    name: string;
    email: string;
}

export default function Users() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const { toast } = useToast();

    const token = localStorage.getItem('token');

    const fetchUsers = async () => {
        try {
            const response = await axios.get(`${API_URL}/users`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error: any) {
            console.error('Erro detalhado:', error);
            toast({
                title: 'Erro ao carregar usuários',
                description: error.response
                    ? `Erro ${error.response.status}: ${error.response.data?.message || 'Erro no servidor'}`
                    : `Erro de conexão: ${error.message}`,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleOpenDialog = (user?: User) => {
        if (user) {
            setEditingUser(user);
            setFormData({ name: user.name, email: user.email, password: '' });
        } else {
            setEditingUser(null);
            setFormData({ name: '', email: '', password: '' });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingUser(null);
        setFormData({ name: '', email: '', password: '' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (editingUser) {
                // Update
                await axios.put(`${API_URL}/users/${editingUser._id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                toast({
                    title: 'Usuário atualizado',
                    description: 'O usuário foi atualizado com sucesso.',
                });
            } else {
                // Create
                await axios.post(`${API_URL}/users`, formData, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                toast({
                    title: 'Usuário criado',
                    description: 'O usuário foi criado com sucesso.',
                });
            }
            handleCloseDialog();
            fetchUsers();
        } catch (error) {
            toast({
                title: 'Erro',
                description: 'Não foi possível salvar o usuário.',
                variant: 'destructive',
            });
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este usuário?')) return;

        try {
            await axios.delete(`${API_URL}/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast({
                title: 'Usuário excluído',
                description: 'O usuário foi excluído com sucesso.',
            });
            fetchUsers();
        } catch (error) {
            toast({
                title: 'Erro',
                description: 'Não foi possível excluir o usuário.',
                variant: 'destructive',
            });
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64 bg-background">
                <div className="text-xl font-medium text-primary animate-pulse">
                    Carregando...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 bg-background text-foreground p-4 sm:p-6 lg:p-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                        Usuários
                    </h2>
                    <p className="text-muted-foreground">Gerencie os usuários do sistema</p>
                </div>
                <Button onClick={() => handleOpenDialog()} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Novo Usuário
                </Button>
            </div>

            <Card className="bg-card border-border shadow-md">
                <CardHeader>
                    <CardTitle className="text-foreground">Lista de Usuários</CardTitle>
                    <CardDescription className="text-muted-foreground">Todos os usuários cadastrados no sistema</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border border-border">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow className="border-border hover:bg-muted/50">
                                    <TableHead className="text-muted-foreground">Nome</TableHead>
                                    <TableHead className="text-muted-foreground">Email</TableHead>
                                    <TableHead className="text-right text-muted-foreground">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(Array.isArray(users) ? users : []).map((user) => (
                                    <TableRow key={user._id} className="border-border hover:bg-muted/50">
                                        <TableCell className="font-medium text-foreground">{user.name}</TableCell>
                                        <TableCell className="text-foreground">{user.email}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleOpenDialog(user)}
                                                className="border-primary/20 hover:bg-primary/10 hover:text-primary"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDelete(user._id)}
                                                className="border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle className="text-foreground">
                            {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
                        </DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                            {editingUser
                                ? 'Atualize as informações do usuário'
                                : 'Preencha os dados para criar um novo usuário'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium text-foreground">
                                    Nome
                                </label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="bg-background/50 border-border focus:border-primary"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium text-foreground">
                                    Email
                                </label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="bg-background/50 border-border focus:border-primary"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="password" className="text-sm font-medium text-foreground">
                                    Senha {editingUser && '(deixe em branco para não alterar)'}
                                </label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required={!editingUser}
                                    className="bg-background/50 border-border focus:border-primary"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={handleCloseDialog} className="border-border hover:bg-muted">
                                Cancelar
                            </Button>
                            <Button type="submit" className="bg-primary hover:bg-primary/90">Salvar</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
