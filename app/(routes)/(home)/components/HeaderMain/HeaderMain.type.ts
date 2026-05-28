type TypeElement = "" | "password" | "folder";
export type DataHeaderMainItemProps = {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  typeElement: TypeElement;
};
