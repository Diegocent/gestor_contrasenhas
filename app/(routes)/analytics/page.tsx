"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Key,
  Folder,
  Star,
  CreditCard,
  Shield,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { calculatePasswordStrength } from "@/lib/password-generator";

interface Stats {
  totalPasswords: number;
  totalFolders: number;
  totalFavorites: number;
  totalCards: number;
  passwordsByStrength: {
    weak: number;
    medium: number;
    good: number;
    strong: number;
  };
  recentPasswords: {
    id: string;
    name: string;
    createdAt: string;
  }[];
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch passwords
        const passwordsRes = await fetch("/api/passwords");
        const passwords = passwordsRes.ok ? await passwordsRes.json() : [];

        // Fetch folders
        const foldersRes = await fetch("/api/folders");
        const folders = foldersRes.ok ? await foldersRes.json() : [];

        // Calculate stats
        const passwordsByStrength = {
          weak: 0,
          medium: 0,
          good: 0,
          strong: 0,
        };

        passwords.forEach((pwd: { password: string; typeElement: string }) => {
          if (pwd.typeElement !== "card") {
            const strength = calculatePasswordStrength(pwd.password);
            if (strength.score <= 2) passwordsByStrength.weak++;
            else if (strength.score <= 4) passwordsByStrength.medium++;
            else if (strength.score <= 5) passwordsByStrength.good++;
            else passwordsByStrength.strong++;
          }
        });

        const loginPasswords = passwords.filter(
          (p: { typeElement: string }) => p.typeElement !== "card"
        );
        const cards = passwords.filter(
          (p: { typeElement: string }) => p.typeElement === "card"
        );
        const favorites = passwords.filter(
          (p: { isFavourite: boolean }) => p.isFavourite
        );

        setStats({
          totalPasswords: loginPasswords.length,
          totalFolders: folders.length,
          totalFavorites: favorites.length,
          totalCards: cards.length,
          passwordsByStrength,
          recentPasswords: loginPasswords.slice(0, 5).map((p: { id: string; name: string; createdAt: string }) => ({
            id: p.id,
            name: p.name,
            createdAt: p.createdAt,
          })),
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const securityScore =
    stats && stats.totalPasswords > 0
      ? Math.round(
          ((stats.passwordsByStrength.strong * 100 +
            stats.passwordsByStrength.good * 75 +
            stats.passwordsByStrength.medium * 50 +
            stats.passwordsByStrength.weak * 25) /
            stats.totalPasswords)
        )
      : 0;

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 className="w-8 h-8 text-blue-500" />
        <h1 className="text-2xl md:text-3xl font-bold">Estadísticas</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Key className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Contraseñas</p>
              <p className="text-2xl font-bold">{stats?.totalPasswords || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Folder className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Carpetas</p>
              <p className="text-2xl font-bold">{stats?.totalFolders || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Star className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Favoritos</p>
              <p className="text-2xl font-bold">{stats?.totalFavorites || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Tarjetas</p>
              <p className="text-2xl font-bold">{stats?.totalCards || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Security Score */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-slate-500" />
            Puntuación de Seguridad
          </h3>
          <div className="flex items-center justify-center py-6">
            <div className="relative">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke={
                    securityScore >= 75
                      ? "#22c55e"
                      : securityScore >= 50
                      ? "#eab308"
                      : "#ef4444"
                  }
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={`${(securityScore / 100) * 440} 440`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl font-bold">{securityScore}%</span>
              </div>
            </div>
          </div>
          <p className="text-center text-slate-500 text-sm">
            {securityScore >= 75
              ? "¡Excelente! Tus contraseñas son seguras"
              : securityScore >= 50
              ? "Bien, pero podrías mejorar algunas contraseñas"
              : "Considera actualizar tus contraseñas débiles"}
          </p>
        </div>

        {/* Password Strength Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <h3 className="text-lg font-semibold mb-4">Fortaleza de Contraseñas</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full" />
              <span className="flex-1 text-sm">Fuertes</span>
              <span className="font-semibold">
                {stats?.passwordsByStrength.strong || 0}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{
                  width: `${
                    stats && stats.totalPasswords > 0
                      ? (stats.passwordsByStrength.strong / stats.totalPasswords) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-blue-500 rounded-full" />
              <span className="flex-1 text-sm">Buenas</span>
              <span className="font-semibold">
                {stats?.passwordsByStrength.good || 0}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{
                  width: `${
                    stats && stats.totalPasswords > 0
                      ? (stats.passwordsByStrength.good / stats.totalPasswords) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-yellow-500 rounded-full" />
              <span className="flex-1 text-sm">Medias</span>
              <span className="font-semibold">
                {stats?.passwordsByStrength.medium || 0}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-yellow-500"
                style={{
                  width: `${
                    stats && stats.totalPasswords > 0
                      ? (stats.passwordsByStrength.medium / stats.totalPasswords) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-500 rounded-full" />
              <span className="flex-1 text-sm">Débiles</span>
              <span className="font-semibold">
                {stats?.passwordsByStrength.weak || 0}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500"
                style={{
                  width: `${
                    stats && stats.totalPasswords > 0
                      ? (stats.passwordsByStrength.weak / stats.totalPasswords) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Security Tips */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-blue-500" />
          Consejos de Seguridad
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <p className="text-sm text-slate-600">
              Usa contraseñas de al menos 12 caracteres
            </p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
            <p className="text-sm text-slate-600">
              Combina mayúsculas, números y símbolos
            </p>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
            <p className="text-sm text-slate-600">
              No reutilices contraseñas entre sitios
            </p>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
            <p className="text-sm text-slate-600">
              Cambia tus contraseñas cada 3-6 meses
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

