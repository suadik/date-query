import {
  Braces, BriefcaseBusiness, CalendarDays, CalendarOff, CalendarPlus, CalendarRange, CalendarSync, CircleAlert, Cog, Download, FileType, Keyboard, Play, ReceiptText, Repeat, Search, Sparkles,
} from 'lucide-react'

const ICONS = {
  introduction: Sparkles,
  installation: Download,
  playground: Play,
  find: Search,
  days: CalendarDays,
  period: CalendarRange,
  except: CalendarOff,
  schedule: Repeat,
  calendar: CalendarPlus,
  billing: CalendarSync,
  invoice: ReceiptText,
  working: BriefcaseBusiness,
  api: Braces,
  input: Keyboard,
  errors: CircleAlert,
  typescript: FileType,
  rust: Cog,
}

export type IconName = keyof typeof ICONS

export default function Icon({ name, size = 16 }: { name: IconName, size?: number }) {
  const Shape = ICONS[name]
  return <Shape size={size} strokeWidth={1.8} aria-hidden="true" />
}
