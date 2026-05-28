"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { BarChart, DoorClosed, House, RectangleEllipsis } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SingleItem } from "../SingleItem";
import {
  dataSidebarElements,
  dataSidebarConfiguration,
} from "./SidebarRoutes.data";
import { useToast } from "@/hooks/use-toast";

export const SidebarRoutes = () => {
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        toast({
          title: "Sesión cerrada",
          description: "Has cerrado sesión correctamente",
        });
        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cerrar la sesión",
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      <SingleItem label="Inicio" icon={House} href="/" />

      {dataSidebarElements.map(({ title, icon: Icon, children }) => (
        <Accordion
          type="single"
          collapsible
          key={title}
          className="w-full px-2"
        >
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger>
              <div className="flex gap-2 items-center">
                <div className="bg-blue-100/20 p-2 rounded-md">
                  <Icon size={20} />
                </div>
                {title}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {children.map(({ item, href, icon: Icon }) => (
                <div key={item}>
                  <Link
                    href={href}
                    className="flex px-6 py-2 gap-2 items-center
                     hover:bg-blue-100/20 duration-300 transition-all rounded-md"
                  >
                    <Icon size={20} />
                    {item}
                  </Link>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}

      <SingleItem
        label="Generador"
        icon={RectangleEllipsis}
        href="/generator"
      />

      {dataSidebarConfiguration.map(({ title, icon: Icon, children }) => (
        <Accordion
          type="single"
          collapsible
          key={title}
          className="w-full px-2"
        >
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger>
              <div className="flex gap-2 items-center">
                <div className="bg-blue-100/20 p-2 rounded-md">
                  <Icon size={20} />
                </div>
                {title}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {children.map(({ item, href, icon: Icon, premiun }) => (
                <div
                  key={item}
                  className="flex items-center justify-between mt-2
                 hover:bg-blue-100/20 transition-all rounded-md pr-1"
                >
                  <Link
                    href={href}
                    className="flex px-6 py-2 gap-2 items-center"
                  >
                    <Icon size={20} />
                    {item}
                  </Link>
                  {premiun && (
                    <span className="text-xs gap-2 bg-blue-400 px-2 py-1 rounded-md">
                      Premium
                    </span>
                  )}
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
      <SingleItem href="/analytics" label="Estadísticas" icon={BarChart} />
      <SingleItem
        onClick={handleLogout}
        href="#"
        label="Cerrar Sesión"
        icon={DoorClosed}
      />
    </div>
  );
};
