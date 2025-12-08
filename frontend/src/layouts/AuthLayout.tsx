import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { LoginHero } from '@/components/login/LoginHero';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  showHero?: boolean;
}

export function AuthLayout({ title, subtitle, children, showHero = true }: AuthLayoutProps) {
  if (!showHero) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-2xl border-0">
            <CardHeader className="text-center pb-4 pt-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
              <p className="text-gray-600">{subtitle}</p>
            </CardHeader>

            <CardContent className="px-8 pb-8">{children}</CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex">
      <div className="hidden lg:flex lg:w-1/2 relative">
        <LoginHero />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
            <p className="text-gray-600">{subtitle}</p>
          </div>

          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}
