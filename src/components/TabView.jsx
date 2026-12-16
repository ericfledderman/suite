import { useEffect, useState } from 'react'
import Tab from '@mui/joy/Tab'
import TabList from '@mui/joy/TabList'
import TabPanel from '@mui/joy/TabPanel'
import Tabs from '@mui/joy/Tabs'

function TabView({ tabs }) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.value ?? false)

  useEffect(() => {
    if (!tabs.some((tab) => tab.value === activeTab)) {
      setActiveTab(tabs[0]?.value ?? false)
    }
  }, [activeTab, tabs])

  if (tabs.length === 0) return null

  return (
    <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)}>
      <TabList
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
          width: '100%',
        }}
      >
        {tabs.map((tab) => (
          <Tab key={tab.value} value={tab.value} aria-label={tab.ariaLabel} sx={{ minWidth: 0, whiteSpace: 'nowrap' }}>
            {tab.icon ?? tab.label}
          </Tab>
        ))}
      </TabList>
      {tabs.map((tab) => (
        <TabPanel
          key={tab.value}
          value={tab.value}
          sx={{
            boxSizing: 'border-box',
            height: 320,
            minHeight: 320,
            overflowY: 'auto',
            px: 0,
            py: 2.5,
          }}
        >
          {tab.content}
        </TabPanel>
      ))}
    </Tabs>
  )
}

export default TabView
