import Box from '@mui/joy/Box'
import Sheet from '@mui/joy/Sheet'

function Root({ navigationOpen = true, children, ...props }) {
  return (
    <Box
      {...props}
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: navigationOpen
          ? { xs: '1fr', md: '240px minmax(0, 1fr)' }
          : { xs: '1fr', md: '64px minmax(0, 1fr)' },
        gridTemplateRows: '64px minmax(0, 1fr)',
        bgcolor: 'background.body',
        ...props.sx,
      }}
    >
      {children}
    </Box>
  )
}

function Header({ children, ...props }) {
  return (
    <Sheet
      component="header"
      variant="outlined"
      {...props}
      sx={{
        gridColumn: '1 / -1',
        gridRow: 1,
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: { xs: 1.5, sm: 2.5 },
        borderTop: 0,
        borderLeft: 0,
        borderRight: 0,
        borderRadius: 0,
        bgcolor: 'background.surface',
        ...props.sx,
      }}
    >
      {children}
    </Sheet>
  )
}

function SideNav({ navigationOpen = true, children, ...props }) {
  return (
    <Sheet
      component="nav"
      aria-label="Solution navigation"
      variant="plain"
      {...props}
      sx={{
        gridColumn: 1,
        gridRow: 2,
        display: { xs: navigationOpen ? 'block' : 'none', md: 'block' },
        position: { xs: 'fixed', md: 'sticky' },
        top: 64,
        height: 'calc(100vh - 64px)',
        width: { xs: 240, md: 'auto' },
        zIndex: { xs: 1200, md: 1 },
        overflowY: 'auto',
        p: navigationOpen ? 1.5 : 1,
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.surface',
        boxShadow: { xs: navigationOpen ? 'lg' : 'none', md: 'none' },
        ...props.sx,
      }}
    >
      {children}
    </Sheet>
  )
}

function Main({ children, ...props }) {
  return (
    <Box
      component="main"
      {...props}
      sx={{
        gridColumn: { xs: 1, md: 2 },
        gridRow: 2,
        minWidth: 0,
        p: { xs: 1.5, sm: 2.5, lg: 3 },
        ...props.sx,
      }}
    >
      {children}
    </Box>
  )
}

export default { Root, Header, SideNav, Main }
