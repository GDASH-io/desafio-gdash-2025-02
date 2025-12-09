import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Activity,
    Calendar,
    Clock,
    AlertCircle,
    CheckCircle,
    RefreshCw,
    Download,
    Loader2,
    FileSpreadsheet
} from 'lucide-react';
import { weatherInsightsAPI } from '@/api/weatherInsights';
import { useAuth } from "../contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { User, LogOut } from "lucide-react";

import { useWeatherInsights, useWeatherInsightsHelpers } from '@/hooks/useWeatherInsights';


const ToastNotification = ({ message, onClose }: any) => {
    if (!message) return null;

    return (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-5">
            <Card className={`w-96 ${message.type === 'error' ? 'border-red-500' : 'border-green-500'}`}>
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        {message.type === 'error' ? (
                            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                        ) : (
                            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        )}
                        <div className="flex-1">
                            <h4 className="font-semibold">{message.title}</h4>
                            <p className="text-sm text-gray-600">{message.description}</p>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            ×
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const WeatherInsightsPage = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };
    const [daysRange, setDaysRange] = useState(3);
    const [toastMessage, setToastMessage] = useState<any>(null);
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [selectedExportDate, setSelectedExportDate] = useState<string>('');

    const { insights, loading, error, refreshing, fetchInsights, refreshInsights } = useWeatherInsights();
    const helpers = useWeatherInsightsHelpers();

    const showToast = (title: string, description: string, type: 'success' | 'error' = 'success') => {
        setToastMessage({ title, description, type });
        setTimeout(() => setToastMessage(null), 5000);
    };

    useEffect(() => {
        fetchInsights(daysRange);
        loadAvailableDates();
    }, []);

    const loadAvailableDates = async () => {
        try {
            const response = await weatherInsightsAPI().getAvailableDates();
            if (response.dates && Array.isArray(response.dates)) {
                setAvailableDates(response.dates);
                if (response.dates.length > 0) {
                    setSelectedExportDate(response.dates[0]);
                }
            }
        } catch (err) {
            console.error('Erro ao carregar datas:', err);
        }
    };

    const handleRefresh = () => {
        refreshInsights(daysRange).then(result => {
            if (result.success) {
                showToast("Dados atualizados!", "Insights meteorológicos atualizados com sucesso.");
                loadAvailableDates();
            } else {
                showToast("Erro ao atualizar", result.error || "Não foi possível atualizar os dados.", "error");
            }
        });
    };

    const handleDaysChange = (value: string) => {
        const days = parseInt(value);
        setDaysRange(days);
        fetchInsights(days).then(result => {
            if (result.success) {
                showToast("Período alterado!", `Análise dos últimos ${days} dias carregada.`);
            } else {
                showToast("Erro ao carregar", result.error || "Não foi possível carregar os dados.", "error");
            }
        });
    };

    const handleExportAll = async () => {
        try {
            showToast("Gerando arquivo...", "Preparando exportação de todos os dados.", "success");
            const blob = await weatherInsightsAPI().exportAll();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `weather-data-all-${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast("Exportação concluída!", "Todos os dados exportados com sucesso.");
        } catch (err: any) {
            showToast("Erro na exportação", err.message || "Não foi possível exportar os dados.", "error");
        }
    };

    const handleExportByDay = async () => {
        if (!selectedExportDate) {
            showToast("Data não selecionada", "Selecione uma data para exportar.", "error");
            return;
        }

        try {
            showToast("Gerando arquivo...", `Preparando exportação do dia ${selectedExportDate}.`, "success");
            const blob = await weatherInsightsAPI().exportByDay(selectedExportDate);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `weather-${selectedExportDate}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast("Exportação concluída!", `Dados do dia ${selectedExportDate} exportados com sucesso.`);
        } catch (err: any) {
            showToast("Erro na exportação", err.message || "Não foi possível exportar os dados do dia.", "error");
        }
    };

    if (loading && !insights) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4 md:p-6 flex items-center justify-center">
                <div className="text-center space-y-4">
                    <RefreshCw className="h-12 w-12 text-blue-600 animate-spin mx-auto" />
                    <p className="text-lg text-gray-600">Analisando dados meteorológicos...</p>
                    <p className="text-sm text-gray-500">Consultando API de insights...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                <ToastNotification message={toastMessage} onClose={() => setToastMessage(null)} />

                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                                <Activity className="h-8 w-8 text-blue-600" />
                                Insights Meteorológicos
                            </h1>
                            <p className="text-gray-600 mt-2">
                                Análise inteligente dos dados climáticos
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Select value={daysRange.toString()} onValueChange={handleDaysChange}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Período" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">Últimas 24h</SelectItem>
                                    <SelectItem value="3">Últimos 3 dias</SelectItem>
                                    <SelectItem value="7">Última semana</SelectItem>
                                    <SelectItem value="14">Últimas 2 semanas</SelectItem>
                                    <SelectItem value="30">Último mês</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button onClick={handleRefresh} disabled={refreshing} variant="outline">
                                {refreshing ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                )}
                                {refreshing ? 'Atualizando...' : 'Atualizar'}
                            </Button>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Membro desde</p>
                                <p className="font-semibold">
                                    {new Date(user?.createdAt || "").toLocaleDateString("pt-BR")}
                                </p>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger className="h-10 w-10 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold hover:from-orange-600 hover:to-orange-700 transition-all">
                                    {user?.fullName?.charAt(0).toUpperCase()}
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium">{user?.fullName}</p>
                                            <p className="text-xs text-gray-500">{user?.email}</p>
                                        </div>
                                    </DropdownMenuLabel>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem asChild>
                                        <Link to="/profile" className="w-full cursor-pointer">
                                            <div className="flex items-center">
                                                <User className="w-4 h-4 mr-2" />
                                                Perfil
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer focus:text-red-700 focus:bg-red-50"
                                    >
                                        <div className="flex items-center">
                                            <LogOut className="w-4 h-4 mr-2" />
                                            Sair
                                        </div>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>



                    {insights && (
                        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                <span>{insights.period?.start} até {insights.period?.end}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                <span>Gerado em {helpers.formatDateTime(insights.generatedAt)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {error && (
                    <Card className="mb-6 border-red-200 bg-red-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-5 w-5 text-red-600" />
                                <div>
                                    <p className="font-medium text-red-800">Erro ao carregar dados</p>
                                    <p className="text-sm text-red-600">{error}</p>
                                    <Button
                                        variant="link"
                                        className="p-0 h-auto text-red-600"
                                        onClick={() => fetchInsights(daysRange)}
                                    >
                                        Tentar novamente
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {insights && !error && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                            <Card className="lg:col-span-3">
                                <CardHeader>
                                    <CardTitle>Resumo do Período</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-700 whitespace-pre-line">{insights.summary}</p>
                                </CardContent>
                            </Card>
                        </div>

                        {insights.daily && insights.daily.length > 0 && (
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle>Análise Diária</CardTitle>
                                    <CardDescription>Detalhamento das condições por dia</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {insights.daily.map((day: any, index: number) => (
                                            <div key={index} className="border rounded-lg p-4">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <h4 className="font-semibold text-lg">{helpers.formatDate(day.date)}</h4>
                                                        <p className="text-sm text-gray-600 mt-1">{day.summary}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        {day.maxTemp !== null && (
                                                            <div className="text-sm">
                                                                <span className="text-gray-600">Max: </span>
                                                                <span className="font-semibold">{day.maxTemp.toFixed(1)}°C</span>
                                                            </div>
                                                        )}
                                                        {day.minTemp !== null && (
                                                            <div className="text-sm">
                                                                <span className="text-gray-600">Min: </span>
                                                                <span className="font-semibold">{day.minTemp.toFixed(1)}°C</span>
                                                            </div>
                                                        )}
                                                        {day.totalRain !== null && day.totalRain > 0 && (
                                                            <div className="text-sm">
                                                                <span className="text-gray-600">Chuva: </span>
                                                                <span className="font-semibold">{day.totalRain.toFixed(1)}mm</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileSpreadsheet className="h-5 w-5" />
                                    Exportar Dados para Excel
                                </CardTitle>
                                <CardDescription>
                                    Baixe os dados meteorológicos em formato Excel
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <h4 className="font-semibold text-sm text-gray-700">Todos os Dados</h4>
                                        <p className="text-sm text-gray-600">
                                            Exporta todos os dados meteorológicos disponíveis no banco de dados.
                                        </p>
                                        <Button onClick={handleExportAll} className="w-full">
                                            <Download className="h-4 w-4 mr-2" />
                                            Exportar Todos os Dados
                                        </Button>
                                    </div>

                                    <div className="space-y-3">
                                        <h4 className="font-semibold text-sm text-gray-700">Dados de Um Dia</h4>
                                        <p className="text-sm text-gray-600">
                                            Selecione uma data específica para exportar apenas os dados daquele dia.
                                        </p>
                                        <div className="flex gap-2">
                                            <Select value={selectedExportDate} onValueChange={setSelectedExportDate}>
                                                <SelectTrigger className="flex-1">
                                                    <SelectValue placeholder="Selecione uma data" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableDates.map((date) => (
                                                        <SelectItem key={date} value={date}>
                                                            {helpers.formatDate(date)}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <Button onClick={handleExportByDay} disabled={!selectedExportDate}>
                                                <Download className="h-4 w-4 mr-2" />
                                                Exportar
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
};

export default WeatherInsightsPage;