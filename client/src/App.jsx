import { Routes, Route, Link as RouterLink } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import AddIcon from '@mui/icons-material/Add';

import SearchBar from './components/SearchBar.jsx';
import HomePage from './pages/HomePage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import RecipePage from './pages/RecipePage.jsx';
import RecipeFormPage from './pages/RecipeFormPage.jsx';
import SearchPage from './pages/SearchPage.jsx';

export default function App() {
  return (
    <>
      <AppBar position="sticky">
        <Toolbar sx={{ gap: { xs: 1, sm: 2 } }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            component={RouterLink}
            to="/"
            sx={{ color: 'inherit', textDecoration: 'none', flexShrink: 0 }}
          >
            <RestaurantIcon />
            {/* Le titre disparaît sur téléphone pour laisser la place à la recherche */}
            <Typography variant="h6" sx={{ display: { xs: 'none', sm: 'block' } }}>
              Recettes familiales
            </Typography>
          </Stack>
          <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }} />
          <SearchBar />
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<AddIcon />}
            component={RouterLink}
            to="/nouvelle"
            sx={{ flexShrink: 0, display: { xs: 'none', md: 'inline-flex' } }}
          >
            Nouvelle recette
          </Button>
          <IconButton
            color="inherit"
            aria-label="nouvelle recette"
            component={RouterLink}
            to="/nouvelle"
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
          >
            <AddIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 4 } }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categorie/:nom" element={<CategoryPage />} />
          <Route path="/recette/:id" element={<RecipePage />} />
          <Route path="/nouvelle" element={<RecipeFormPage />} />
          <Route path="/recette/:id/modifier" element={<RecipeFormPage edit />} />
          <Route path="/recherche" element={<SearchPage />} />
        </Routes>
      </Container>
    </>
  );
}
