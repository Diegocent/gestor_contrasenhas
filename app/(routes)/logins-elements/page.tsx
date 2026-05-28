"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Star,
  Earth,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Password {
  id: string;
  name: string;
  username: string;
  password: string;
  urlWebsite: string | null;
  isFavourite: boolean;
  typeElement: string;
  folder: {
    id: string;
    name: string;
  } | null;
}

export default function LoginsPage() {
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchLogins = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/passwords");
      if (response.ok) {
        const data = await response.json();
        // Filter only login type elements
        setPasswords(data.filter((p: Password) => p.typeElement === "login"));
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los inicios de sesión",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogins();
  }, []);

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast({
      title: "Copiado",
      description: "Copiado al portapapeles",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Earth className="w-8 h-8 text-blue-500" />
        <h1 className="text-2xl md:text-3xl font-bold">Inicios de Sesión</h1>
      </div>

      {passwords.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Earth className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            No hay inicios de sesión
          </h3>
          <p className="text-slate-500">
            Agrega tus credenciales de sitios web
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {passwords.map((password) => (
            <div
              key={password.id}
              className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-800 truncate">
                      {password.name}
                    </h3>
                    {password.folder && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {password.folder.name}
                      </span>
                    )}
                    {password.isFavourite && (
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate">{password.username}</p>
                  {password.urlWebsite && (
                    <p className="text-xs text-blue-500 truncate mt-1">
                      {password.urlWebsite}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <div className="flex items-center gap-2 mr-2">
                    <code className="text-sm bg-slate-100 px-2 py-1 rounded font-mono">
                      {visiblePasswords.has(password.id)
                        ? password.password
                        : "••••••••"}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => togglePasswordVisibility(password.id)}
                    >
                      {visiblePasswords.has(password.id) ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(password.username)}
                    title="Copiar usuario"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>

                  {password.urlWebsite && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => window.open(password.urlWebsite!, "_blank")}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

