import List from '@mui/joy/List'
import ListItem from '@mui/joy/ListItem'
import ListItemButton from '@mui/joy/ListItemButton'
import ListItemContent from '@mui/joy/ListItemContent'
import ListItemDecorator from '@mui/joy/ListItemDecorator'
import ListSubheader from '@mui/joy/ListSubheader'
import Typography from '@mui/joy/Typography'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import AllInclusiveOutlinedIcon from '@mui/icons-material/AllInclusiveOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined'

const icons = [InboxOutlinedIcon, TodayOutlinedIcon, EventOutlinedIcon, AllInclusiveOutlinedIcon, ArchiveOutlinedIcon]

export default function Navigation({ definition, activeView, onSelectView, open = true }) {
  const views = definition?.views?.collections ?? [{ id: 'all', title: `All ${definition?.title ?? 'Items'}s` }]

  return (
    <List size="sm" sx={{ '--ListItem-radius': '8px', '--List-gap': '4px', minWidth: 0 }}>
      {open ? <ListItem nested>
        <ListSubheader sx={{ px: 1.25, fontWeight: 700, color: 'text.tertiary' }}>Browse</ListSubheader>
      </ListItem> : null}
      {views.map((view, index) => {
        const Icon = icons[index] ?? ViewListOutlinedIcon
        return <ListItem key={view.id}>
          <ListItemButton selected={activeView === view.id} onClick={() => onSelectView(view.id)} sx={{ minHeight: 40, px: open ? 1.25 : 1, justifyContent: open ? 'flex-start' : 'center' }}>
            <ListItemDecorator sx={{ minWidth: open ? 32 : 0 }}><Icon fontSize="small" /></ListItemDecorator>
            {open ? <ListItemContent>{view.title}</ListItemContent> : null}
          </ListItemButton>
        </ListItem>
      })}
      {!open && views.length === 0 ? <Typography level="body-xs" sx={{ display: 'none' }}>No views</Typography> : null}
    </List>
  )
}
