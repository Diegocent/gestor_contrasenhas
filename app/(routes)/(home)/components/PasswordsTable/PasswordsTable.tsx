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
  Search,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EditPasswordForm } from "../EditPasswordForm";

interface Password {
  id: string;
  name: string;
  username: string;
  password: string;
  urlWebsite: string | null;
  notes: string | null;
  typeElement: string;
  isFavourite: boolean;
  createdAt: string;
  folder: {
    id: string;
    name: string;
  } | null;
}

interface PasswordsTableProps {
  refreshTrigger?: number;
}

export const PasswordsTable = ({ refreshTrigger }: PasswordsTableProps) => {
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState<Password | null>(null);
  const { toast } = useToast();

  const fetchPasswords = async () => {
    setIsLoading(true);
    try {
      const url = searchQuery
        ? `/api/passwords?search=${encodeURIComponent(searchQuery)}`
        : "/api/passwords";
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setPasswords(data);
      }
    } catch (error) {
      console.error("Error fetching passwords:", error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las contraseñas",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPasswords();
  }, [refreshTrigger]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchPasswords();
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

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

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text);
    toast({
      title: "Copiado",
      description: `${type} copiado al portapapeles`,
    });
  };

  const toggleFavourite = async (password: Password) => {
    try {
      const response = await fetch(`/api/passwords/${password.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavourite: !password.isFavourite }),
      });

      if (response.ok) {
        setPasswords((prev) =>
          prev.map((p) =>
            p.id === password.id ? { ...p, isFavourite: !p.isFavourite } : p
          )
        );
        toast({
          title: password.isFavourite ? "Eliminado de favoritos" : "Añadido a favoritos",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/passwords/${deleteId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPasswords((prev) => prev.filter((p) => p.id !== deleteId));
        toast({
          title: "Eliminado",
          description: "La contraseña ha sido eliminada",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar",
        variant: "destructive",
      });
    } finally {
      setDeleteId(null);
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
    <div className="mt-6">
      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          placeholder="Buscar contraseñas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {passwords.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            No hay contraseñas
          </h3>
          <p className="text-slate-500">
            Agrega tu primera contraseña usando el botón &quot;Nuevo&quot;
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
                </div>

                <div className="flex items-center gap-1">
                  {/* Password visibility toggle */}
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

                  {/* Action buttons */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(password.password, "Contraseña")}
                    title="Copiar contraseña"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>

                  {password.urlWebsite && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => window.open(password.urlWebsite!, "_blank")}
                      title="Abrir sitio web"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => toggleFavourite(password)}
                    title={password.isFavourite ? "Quitar de favoritos" : "Añadir a favoritos"}
                  >
                    {password.isFavourite ? (
                      <StarOff className="w-4 h-4" />
                    ) : (
                      <Star className="w-4 h-4" />
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setEditPassword(password)}
                    title="Editar"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => setDeleteId(password.id)}
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar contraseña?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. La contraseña será eliminada
              permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editPassword} onOpenChange={() => setEditPassword(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Editar Contraseña</DialogTitle>
          </DialogHeader>
          {editPassword && (
            <EditPasswordForm
              password={editPassword}
              onSuccess={() => {
                setEditPassword(null);
                fetchPasswords();
              }}
              onCancel={() => setEditPassword(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

