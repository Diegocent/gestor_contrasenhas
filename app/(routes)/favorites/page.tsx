"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Copy,
  Edit,
  Trash2,
  ExternalLink,
  Star,
  StarOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Password {
  id: string;
  name: string;
  username: string;
  password: string;
  urlWebsite: string | null;
  isFavourite: boolean;
  folder: {
    id: string;
    name: string;
  } | null;
}

export default function FavoritesPage() {
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/passwords?favourites=true");
      if (response.ok) {
        const data = await response.json();
        setPasswords(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los favoritos",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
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
      description: "Contraseña copiada al portapapeles",
    });
  };

  const removeFavorite = async (password: Password) => {
    try {
      const response = await fetch(`/api/passwords/${password.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavourite: false }),
      });

      if (response.ok) {
        setPasswords((prev) => prev.filter((p) => p.id !== password.id));
        toast({
          title: "Eliminado de favoritos",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        variant: "destructive",
      });
    }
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
        <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
        <h1 className="text-2xl md:text-3xl font-bold">Favoritos</h1>
      </div>

      {passwords.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            No tienes favoritos
          </h3>
          <p className="text-slate-500">
            Marca contraseñas como favoritas para acceder rápidamente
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
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <h3 className="font-semibold text-slate-800 truncate">
                      {password.name}
                    </h3>
                    {password.folder && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {password.folder.name}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate">{password.username}</p>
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
                    onClick={() => copyToClipboard(password.password)}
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

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-yellow-500 hover:text-yellow-600"
                    onClick={() => removeFavorite(password)}
                  >
                    <StarOff className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

