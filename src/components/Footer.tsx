import { Leaf } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-secondary py-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-secondary-foreground">PlantCare Pro</span>
            </div>
            <p className="text-muted-foreground max-w-md">
              Transformez votre passion pour les plantes en expertise professionnelle. 
              Rejoignez plus de 1,200 passionnés qui prennent soin de leurs plantes comme des pros.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-secondary-foreground mb-4">Produit</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#features" className="hover:text-secondary-foreground transition-colors">Fonctionnalités</a></li>
              <li><a href="#pricing" className="hover:text-secondary-foreground transition-colors">Tarifs</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">API</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Intégrations</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-secondary-foreground mb-4">Support</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Centre d'aide</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Communauté</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-secondary-foreground transition-colors">Statut</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">
            © 2024 PlantCare Pro. Tous droits réservés.
          </p>
          <div className="flex space-x-6 text-sm text-muted-foreground mt-4 md:mt-0">
            <a href="#" className="hover:text-secondary-foreground transition-colors">
              Confidentialité
            </a>
            <a href="#" className="hover:text-secondary-foreground transition-colors">
              Conditions
            </a>
            <a href="#" className="hover:text-secondary-foreground transition-colors">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;