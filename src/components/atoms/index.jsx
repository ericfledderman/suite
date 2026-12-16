import JoyAlert from '@mui/joy/Alert'
import JoyAutocomplete from '@mui/joy/Autocomplete'
import JoyAvatar from '@mui/joy/Avatar'
import JoyAvatarGroup from '@mui/joy/AvatarGroup'
import JoyBadge from '@mui/joy/Badge'
import JoyBox from '@mui/joy/Box'
import JoyBreadcrumbs from '@mui/joy/Breadcrumbs'
import JoyCard from '@mui/joy/Card'
import JoyChip from '@mui/joy/Chip'
import JoyCircularProgress from '@mui/joy/CircularProgress'
import JoyCssBaseline from '@mui/joy/CssBaseline'
import JoyDivider from '@mui/joy/Divider'
import JoyDropdown from '@mui/joy/Dropdown'
import JoyFormControl from '@mui/joy/FormControl'
import JoyFormHelperText from '@mui/joy/FormHelperText'
import JoyFormLabel from '@mui/joy/FormLabel'
import JoyGlobalStyles from '@mui/joy/GlobalStyles'
import JoyIconButton from '@mui/joy/IconButton'
import JoyInput from '@mui/joy/Input'
import JoyList from '@mui/joy/List'
import JoyListItem from '@mui/joy/ListItem'
import JoyListItemButton from '@mui/joy/ListItemButton'
import JoyListItemContent from '@mui/joy/ListItemContent'
import JoyListItemDecorator from '@mui/joy/ListItemDecorator'
import JoyListSubheader from '@mui/joy/ListSubheader'
import JoyLink from '@mui/joy/Link'
import JoyMenu from '@mui/joy/Menu'
import JoyMenuButton from '@mui/joy/MenuButton'
import JoyMenuItem from '@mui/joy/MenuItem'
import JoyModal from '@mui/joy/Modal'
import JoyModalDialog from '@mui/joy/ModalDialog'
import JoyOption from '@mui/joy/Option'
import JoySelect from '@mui/joy/Select'
import JoySheet from '@mui/joy/Sheet'
import JoyStack from '@mui/joy/Stack'
import JoySwitch from '@mui/joy/Switch'
import JoyTab from '@mui/joy/Tab'
import JoyTabList from '@mui/joy/TabList'
import JoyTabPanel from '@mui/joy/TabPanel'
import JoyTabs from '@mui/joy/Tabs'
import JoyTable from '@mui/joy/Table'
import JoyTextarea from '@mui/joy/Textarea'
import JoyToggleButtonGroup from '@mui/joy/ToggleButtonGroup'
import JoyTooltip from '@mui/joy/Tooltip'
import JoyTypography from '@mui/joy/Typography'

function wrap(Component, displayName) {
  function SuiteComponent(props) {
    return <Component {...props} />
  }
  SuiteComponent.displayName = displayName
  return SuiteComponent
}

export { default as Button } from './input/Button.jsx'
export { default as Checkbox } from './input/Checkbox.jsx'
export const Alert = wrap(JoyAlert, 'Alert')
export const Autocomplete = wrap(JoyAutocomplete, 'Autocomplete')
export const Avatar = wrap(JoyAvatar, 'Avatar')
export const AvatarGroup = wrap(JoyAvatarGroup, 'AvatarGroup')
export const Badge = wrap(JoyBadge, 'Badge')
export const Box = wrap(JoyBox, 'Box')
export const Breadcrumbs = wrap(JoyBreadcrumbs, 'Breadcrumbs')
export const Card = wrap(JoyCard, 'Card')
export const Chip = wrap(JoyChip, 'Chip')
export const CircularProgress = wrap(JoyCircularProgress, 'CircularProgress')
export const CssBaseline = wrap(JoyCssBaseline, 'CssBaseline')
export const Divider = wrap(JoyDivider, 'Divider')
export const Dropdown = wrap(JoyDropdown, 'Dropdown')
export const FormControl = wrap(JoyFormControl, 'FormControl')
export const FormHelperText = wrap(JoyFormHelperText, 'FormHelperText')
export const FormLabel = wrap(JoyFormLabel, 'FormLabel')
export const GlobalStyles = wrap(JoyGlobalStyles, 'GlobalStyles')
export const IconButton = wrap(JoyIconButton, 'IconButton')
export const Input = wrap(JoyInput, 'Input')
export const List = wrap(JoyList, 'List')
export const ListItem = wrap(JoyListItem, 'ListItem')
export const ListItemButton = wrap(JoyListItemButton, 'ListItemButton')
export const ListItemContent = wrap(JoyListItemContent, 'ListItemContent')
export const ListItemDecorator = wrap(JoyListItemDecorator, 'ListItemDecorator')
export const ListSubheader = wrap(JoyListSubheader, 'ListSubheader')
export const Link = wrap(JoyLink, 'Link')
export const Menu = wrap(JoyMenu, 'Menu')
export const MenuButton = wrap(JoyMenuButton, 'MenuButton')
export const MenuItem = wrap(JoyMenuItem, 'MenuItem')
export const Modal = wrap(JoyModal, 'Modal')
export const ModalDialog = wrap(JoyModalDialog, 'ModalDialog')
export const Option = wrap(JoyOption, 'Option')
export const Select = wrap(JoySelect, 'Select')
export const Sheet = wrap(JoySheet, 'Sheet')
export const Stack = wrap(JoyStack, 'Stack')
export const Switch = wrap(JoySwitch, 'Switch')
export const Tab = wrap(JoyTab, 'Tab')
export const TabList = wrap(JoyTabList, 'TabList')
export const TabPanel = wrap(JoyTabPanel, 'TabPanel')
export const Tabs = wrap(JoyTabs, 'Tabs')
export const Table = wrap(JoyTable, 'Table')
export const Textarea = wrap(JoyTextarea, 'Textarea')
export const ToggleButtonGroup = wrap(JoyToggleButtonGroup, 'ToggleButtonGroup')
export const Tooltip = wrap(JoyTooltip, 'Tooltip')
export const Typography = wrap(JoyTypography, 'Typography')
