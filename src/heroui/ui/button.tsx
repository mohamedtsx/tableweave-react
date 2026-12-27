import { Button as HeroButton, type ButtonProps } from "@heroui/react";
import { createContext, useContext, type ComponentType } from "react";

export const ButtonContext = createContext<ComponentType<ButtonProps> | undefined>(undefined);

export function Button(props: ButtonProps) {
  const Component = useContext(ButtonContext) ?? HeroButton;
  return <Component {...props} />;
}
