"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dataHeaderMain } from "./HeaderMain.data";
import { FormAddElement } from "../FormAddElement";
import { FormAddFolder } from "../FormAddFolder";

interface HeaderMainProps {
  onPasswordAdded?: () => void;
}

export const HeaderMain = ({ onPasswordAdded }: HeaderMainProps) => {
  const [typeElement, setTypeElement] = useState<"password" | "folder" | "">();
  const [openDialog, setOpenDialog] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);

  const closeDialogAndDropdown = () => {
    setOpenDialog(false);
    setOpenDropdown(false);
    onPasswordAdded?.();
  };

  return (
    <div className="flex justify-between items-center">
      <h1 className="text-xl md:text-3xl font-semibold">
        Todas las cajas fuertes
      </h1>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DropdownMenu open={openDropdown} onOpenChange={setOpenDropdown}>
          <DropdownMenuTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Nuevo <ChevronDown className="ml-2" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="p-0">
            <DropdownMenuLabel>
              <DialogTrigger asChild>
                <div className="flex flex-col">
                  {dataHeaderMain.map(({ icon: Icon, typeElement, text }) => (
                    <Button
                      key={typeElement}
                      variant="ghost"
                      onClick={() => setTypeElement(typeElement)}
                      className="justify-start"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      <p>{text}</p>
                    </Button>
                  ))}
                </div>
              </DialogTrigger>
            </DropdownMenuLabel>
          </DropdownMenuContent>
        </DropdownMenu>
        <DialogContent className={typeElement === "password" ? "sm:max-w-[825px]" : "sm:max-w-[425px]"}>
          <DialogHeader>
            <DialogTitle>
              {typeElement === "password" ? "Nueva Contraseña" : "Nueva Carpeta"}
            </DialogTitle>
          </DialogHeader>
          {typeElement === "password" && (
            <FormAddElement onSuccess={closeDialogAndDropdown} />
          )}
          {typeElement === "folder" && (
            <FormAddFolder onSuccess={closeDialogAndDropdown} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
