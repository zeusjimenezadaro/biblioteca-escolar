// Fila deslizable de filtros tipo píldora (categorías del catálogo, estados de los préstamos).
// La opción con valor "" es «todas»; tocar el filtro activo lo quita.
import { ScrollView } from "react-native";
import Chip from "./Chip";

type Option = { value: string; label: string };
type Props = { options: Option[]; value: string; onChange: (value: string) => void };

export default function ChipBar({ options, value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
    >
      {options.map((option) => (
        <Chip
          key={option.value || "todas"}
          label={option.label}
          active={value === option.value}
          onPress={() => onChange(value === option.value ? "" : option.value)}
        />
      ))}
    </ScrollView>
  );
}
