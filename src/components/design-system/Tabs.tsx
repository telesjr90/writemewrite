import React from 'react';
import {
  Tabs as MuiTabs,
  Tab as MuiTab,
  Box,
  styled,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMonitoring } from '../../providers/MonitoringProvider';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  path?: string;
  content?: React.ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  onChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'standard' | 'scrollable' | 'fullWidth';
  centered?: boolean;
  showContent?: boolean;
  useRouter?: boolean;
  baseUrl?: string;
  trackingId?: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: string;
  value: string;
}

const StyledTabs = styled(MuiTabs)(({ theme }) => ({
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& .MuiTab-root': {
    textTransform: 'none',
    minWidth: 0,
    padding: theme.spacing(1, 2),
    [theme.breakpoints.up('sm')]: {
      minWidth: 0,
    },
  },
}));

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

export const Tabs: React.FC<TabsProps> = ({
  items,
  value: controlledValue,
  onChange,
  orientation = 'horizontal',
  variant = 'standard',
  centered = false,
  showContent = true,
  useRouter = false,
  baseUrl = '',
  trackingId,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { trackEvent } = useMonitoring();
  const navigate = useNavigate();
  const location = useLocation();

  // If using router, get the active tab from the URL
  const activeTabFromUrl = React.useMemo(() => {
    if (!useRouter) return null;
    const path = location.pathname.replace(baseUrl, '').split('/')[1];
    return items.find((item) => item.path === path)?.id || items[0]?.id;
  }, [useRouter, location.pathname, baseUrl, items]);

  const [value, setValue] = React.useState<string>(
    controlledValue || activeTabFromUrl || items[0]?.id || ''
  );

  // Update value when controlled value changes
  React.useEffect(() => {
    if (controlledValue !== undefined) {
      setValue(controlledValue);
    }
  }, [controlledValue]);

  // Update value when URL changes
  React.useEffect(() => {
    if (useRouter && activeTabFromUrl) {
      setValue(activeTabFromUrl);
    }
  }, [useRouter, activeTabFromUrl]);

  const handleChange = React.useCallback(
    (event: React.SyntheticEvent, newValue: string) => {
      setValue(newValue);
      
      const selectedTab = items.find((item) => item.id === newValue);
      
      if (useRouter && selectedTab?.path) {
        navigate(`${baseUrl}/${selectedTab.path}`);
      }

      onChange?.(newValue);

      if (trackingId) {
        trackEvent('tab_change', {
          tabsId: trackingId,
          tabId: newValue,
          tabLabel: selectedTab?.label,
        });
      }
    },
    [items, useRouter, baseUrl, navigate, onChange, trackEvent, trackingId]
  );

  // Adjust variant based on screen size and number of tabs
  const effectiveVariant = React.useMemo(() => {
    if (variant !== 'standard') return variant;
    if (isMobile) return 'scrollable';
    if (items.length > 3) return 'scrollable';
    return 'standard';
  }, [variant, isMobile, items.length]);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <StyledTabs
          value={value}
          onChange={handleChange}
          orientation={orientation}
          variant={effectiveVariant}
          centered={centered && effectiveVariant === 'standard'}
          scrollButtons={effectiveVariant === 'scrollable'}
          allowScrollButtonsMobile
          aria-label="tabs"
        >
          {items.map((item) => (
            <MuiTab
              key={item.id}
              value={item.id}
              label={item.label}
              icon={item.icon}
              iconPosition="start"
              disabled={item.disabled}
              id={`tab-${item.id}`}
              aria-controls={`tabpanel-${item.id}`}
            />
          ))}
        </StyledTabs>
      </Box>
      {showContent && items.map((item) => (
        <TabPanel key={item.id} value={value} index={item.id}>
          {item.content}
        </TabPanel>
      ))}
    </Box>
  );
}; 