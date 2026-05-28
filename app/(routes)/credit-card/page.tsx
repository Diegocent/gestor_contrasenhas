"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Copy,
  Edit,
  Trash2,
  CreditCard,
  Plus,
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
import { FormAddCard } from "./components/FormAddCard";

interface Card {
  id: string;
  name: string;
  username: string; // Card holder name
  password: string; // Card number (encrypted)
  urlWebsite: string | null; // CVV (encrypted)
  notes: string | null; // Expiry date
  typeElement: string;
  isFavourite: boolean;
}

export default function CreditCardPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const { toast } = useToast();

  const fetchCards = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/passwords");
      if (response.ok) {
        const data = await response.json();
        setCards(data.filter((p: Card) => p.typeElement === "card"));
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las tarjetas",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const toggleCardVisibility = (id: string) => {
    setVisibleCards((prev) => {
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

  const formatCardNumber = (number: string) => {
    return number.replace(/(.{4})/g, "$1 ").trim();
  };

  const maskCardNumber = (number: string) => {
    if (number.length < 4) return "•••• •••• •••• ••••";
    return "•••• •••• •••• " + number.slice(-4);
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/passwords/${deleteId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setCards((prev) => prev.filter((c) => c.id !== deleteId));
        toast({
          title: "Eliminada",
          description: "La tarjeta ha sido eliminada",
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CreditCard className="w-8 h-8 text-purple-500" />
          <h1 className="text-2xl md:text-3xl font-bold">Tarjetas</h1>
        </div>
        <Button onClick={() => setShowAddDialog(true)} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          Nueva Tarjeta
        </Button>
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-8 h-8 text-purple-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            No tienes tarjetas guardadas
          </h3>
          <p className="text-slate-500 mb-4">
            Agrega tus tarjetas de crédito o débito de forma segura
          </p>
          <Button onClick={() => setShowAddDialog(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Agregar Tarjeta
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden"
            >
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>

              <div className="relative">
                {/* Card name and actions */}
                <div className="flex justify-between items-start mb-8">
                  <span className="text-lg font-semibold">{card.name}</span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10"
                      onClick={() => copyToClipboard(card.password, "Número")}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-white/10"
                      onClick={() => setDeleteId(card.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Card number */}
                <div className="mb-6">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-mono tracking-wider">
                      {visibleCards.has(card.id)
                        ? formatCardNumber(card.password)
                        : maskCardNumber(card.password)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-white/70 hover:text-white hover:bg-white/10"
                      onClick={() => toggleCardVisibility(card.id)}
                    >
                      {visibleCards.has(card.id) ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Card holder and expiry */}
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-white/50 mb-1">TITULAR</p>
                    <p className="font-medium uppercase">{card.username}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/50 mb-1">VENCE</p>
                    <p className="font-medium">{card.notes || "MM/AA"}</p>
                  </div>
                  {card.urlWebsite && (
                    <div className="text-right">
                      <p className="text-xs text-white/50 mb-1">CVV</p>
                      <p className="font-medium">
                        {visibleCards.has(card.id) ? card.urlWebsite : "•••"}
                      </p>
                    </div>
                  )}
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
            <DialogTitle>¿Eliminar tarjeta?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. La tarjeta será eliminada permanentemente.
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

      {/* Add card dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Nueva Tarjeta</DialogTitle>
          </DialogHeader>
          <FormAddCard
            onSuccess={() => {
              setShowAddDialog(false);
              fetchCards();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

