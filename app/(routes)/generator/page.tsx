"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Copy, RefreshCw, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  generatePassword,
  calculatePasswordStrength,
} from "@/lib/password-generator";

export default function GeneratorPage() {
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const { toast } = useToast();

  const strength = calculatePasswordStrength(password);

  const handleGenerate = () => {
    const newPassword = generatePassword({
      length,
      ...options,
    });
    setPassword(newPassword);
    setCopied(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    toast({
      title: "¡Copiado!",
      description: "Contraseña copiada al portapapeles",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        Generador de Contraseñas
      </h1>

      {/* Password Display */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 mb-6 shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 bg-slate-700/50 rounded-xl p-4 font-mono text-xl text-white break-all">
            {password || "Genera una contraseña"}
          </div>
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleCopy}
              variant="secondary"
              size="icon"
              className="h-12 w-12 rounded-xl"
              disabled={!password}
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </Button>
            <Button
              onClick={handleGenerate}
              variant="secondary"
              size="icon"
              className="h-12 w-12 rounded-xl"
            >
              <RefreshCw className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Strength indicator */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Fortaleza</span>
            <span className="text-white font-medium">{strength.label}</span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full ${strength.color} transition-all duration-300`}
              style={{ width: `${(strength.score / 7) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
        <h2 className="text-lg font-semibold mb-4">Opciones</h2>

        {/* Length slider */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <Label>Longitud de la contraseña</Label>
            <span className="text-blue-600 font-semibold">{length}</span>
          </div>
          <input
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>8</span>
            <span>64</span>
          </div>
        </div>

        {/* Character options */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
            <Checkbox
              id="uppercase"
              checked={options.uppercase}
              onCheckedChange={(checked) =>
                setOptions({ ...options, uppercase: !!checked })
              }
            />
            <Label htmlFor="uppercase" className="cursor-pointer">
              Mayúsculas (A-Z)
            </Label>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
            <Checkbox
              id="lowercase"
              checked={options.lowercase}
              onCheckedChange={(checked) =>
                setOptions({ ...options, lowercase: !!checked })
              }
            />
            <Label htmlFor="lowercase" className="cursor-pointer">
              Minúsculas (a-z)
            </Label>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
            <Checkbox
              id="numbers"
              checked={options.numbers}
              onCheckedChange={(checked) =>
                setOptions({ ...options, numbers: !!checked })
              }
            />
            <Label htmlFor="numbers" className="cursor-pointer">
              Números (0-9)
            </Label>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
            <Checkbox
              id="symbols"
              checked={options.symbols}
              onCheckedChange={(checked) =>
                setOptions({ ...options, symbols: !!checked })
              }
            />
            <Label htmlFor="symbols" className="cursor-pointer">
              Símbolos (!@#$%)
            </Label>
          </div>
        </div>

        {/* Generate button */}
        <Button
          onClick={handleGenerate}
          className="w-full mt-6 h-12 bg-blue-600 hover:bg-blue-700"
        >
          <RefreshCw className="w-5 h-5 mr-2" />
          Generar Nueva Contraseña
        </Button>
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <h3 className="font-semibold text-blue-800 mb-2">
          💡 Consejos para contraseñas seguras
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Usa al menos 12 caracteres</li>
          <li>• Combina mayúsculas, minúsculas, números y símbolos</li>
          <li>• No uses información personal</li>
          <li>• Usa una contraseña diferente para cada cuenta</li>
        </ul>
      </div>
    </div>
  );
}

