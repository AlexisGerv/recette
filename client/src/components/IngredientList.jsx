import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';

// Affiche une quantité recalculée sans décimales inutiles (250, 0.5, 1.33…).
function formatQuantity(value) {
  if (value == null) return null;
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace('.', ',');
}

// Liste des ingrédients avec quantités recalculées selon les portions :
// quantiteAffichee = quantity * (portionsVoulues / base_servings)
export default function IngredientList({ ingredients, servings, baseServings }) {
  const ratio = servings / baseServings;

  return (
    <List dense>
      {ingredients.map((ing) => {
        const scaled = ing.quantity != null ? formatQuantity(ing.quantity * ratio) : null;
        return (
          <ListItem key={ing.id} divider>
            <ListItemText
              primary={
                <>
                  {scaled != null && (
                    <Typography component="span" fontWeight="bold">
                      {scaled}
                      {ing.unit ? ` ${ing.unit}` : ''}{' '}
                    </Typography>
                  )}
                  {ing.name}
                  {scaled == null && (
                    <Typography component="span" color="text.secondary">
                      {' '}
                      (selon le goût)
                    </Typography>
                  )}
                </>
              }
            />
          </ListItem>
        );
      })}
    </List>
  );
}
