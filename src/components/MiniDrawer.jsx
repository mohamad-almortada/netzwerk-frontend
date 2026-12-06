import * as React from 'react';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import SearchIcon from '@mui/icons-material/Search';
import ListAltIcon from '@mui/icons-material/ListAlt';
import TuneIcon from '@mui/icons-material/Tune';
import LogoutIcon from '@mui/icons-material/Logout';

const drawerWidth = 240;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  variants: [
    {
      props: ({ open }) => open,
      style: {
        ...openedMixin(theme),
        '& .MuiDrawer-paper': openedMixin(theme),
      },
    },
    {
      props: ({ open }) => !open,
      style: {
        ...closedMixin(theme),
        '& .MuiDrawer-paper': closedMixin(theme),
      },
    },
  ],
}));

// Einträge der Seitenleiste; "account" öffnet den Konto-Dialog, die übrigen ein Seitenpanel.
const ITEMS = [
  { id: 'search', label: 'Suche', icon: <SearchIcon /> },
  { id: 'list', label: 'Liste', icon: <ListAltIcon /> },
  { id: 'account', label: 'Konto', icon: <ManageAccountsIcon /> },
  { id: 'customize', label: 'Anpassen', icon: <TuneIcon /> },
];

export default function MiniDrawer({
  userLabel,
  onLogout,
  activeId,
  disabledIds = [],
  onSelect,
}) {
  const [open, setOpen] = React.useState(false);
  const handleDrawer = () => {
    setOpen(!open);
  };
  const itemSx = {
    minHeight: 48,
    px: 2.5,
    justifyContent: open ? 'initial' : 'center',
  };
  const iconSx = {
    minWidth: 0,
    justifyContent: 'center',
    mr: open ? 3 : 'auto',
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />

      <Drawer variant="permanent" open={open}>
        <DrawerHeader>
          <IconButton onClick={handleDrawer} aria-label="Menü">
            <MenuIcon />
          </IconButton>
        </DrawerHeader>
        <Divider />
        <List>
          {ITEMS.map(({ id, label, icon }) => (
            <ListItem key={id} disablePadding sx={{ display: 'block' }}>
              <ListItemButton
                selected={activeId === id}
                disabled={disabledIds.includes(id)}
                onClick={() => {
                  setOpen(false); // das Panel soll nicht unter der aufgeklappten Leiste liegen
                  onSelect(id);
                }}
                aria-label={label}
                sx={itemSx}
              >
                <ListItemIcon sx={iconSx}>{icon}</ListItemIcon>
                <ListItemText primary={label} sx={{ opacity: open ? 1 : 0 }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider sx={{ mt: 'auto' }} />
        <List>
          <ListItem disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={onLogout}
              aria-label="Abmelden"
              sx={itemSx}
            >
              <ListItemIcon sx={iconSx}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText
                primary={userLabel ? `Abmelden (${userLabel})` : 'Abmelden'}
                sx={{ opacity: open ? 1 : 0 }}
              />
            </ListItemButton>
          </ListItem>
        </List>
      </Drawer>
    </Box>
  );
}
