
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Camera, Users, MessageCircle, Shield, Zap, Heart } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  
  const features = [
    {
      icon: <Camera className="h-8 w-8 text-blue-600" />,
      title: "Reconnaissance Faciale",
      description: "IA avancée pour identifier automatiquement chaque enfant sur les photos"
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-green-600" />,
      title: "Bot WhatsApp Automatique",
      description: "Envoi instantané et sécurisé des photos aux parents via WhatsApp"
    },
    {
      icon: <Users className="h-8 w-8 text-purple-600" />,
      title: "Gestion Simplifiée",
      description: "Interface intuitive pour gérer enfants, photos et communications"
    },
    {
      icon: <Shield className="h-8 w-8 text-red-600" />,
      title: "Sécurité Maximale",
      description: "Protection des données et envoi ciblé uniquement aux parents concernés"
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-600" />,
      title: "Traitement Rapide",
      description: "Analyse et envoi des photos en temps réel pendant la journée"
    },
    {
      icon: <Heart className="h-8 w-8 text-pink-600" />,
      title: "Lien Parent-Enfant",
      description: "Renforce la connexion entre parents et enfants tout au long de la journée"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">
                Crèche Connect
              </h1>
              <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
                La première plateforme avec reconnaissance faciale et bot WhatsApp 
                pour partager automatiquement les moments précieux de vos enfants
              </p>
              <Button 
                size="lg" 
                onClick={() => navigate('/dashboard')}
                className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 rounded-full transform hover:scale-105 transition-all duration-200"
              >
                Accéder à la Plateforme
                <Camera className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Une Solution Innovante
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Révolutionnez la communication entre votre crèche et les parents 
              grâce à l'intelligence artificielle
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-gray-50 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl font-semibold text-gray-900">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* How it Works Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comment ça Marche ?
            </h2>
            <p className="text-xl text-gray-600">
              Un processus simple en 3 étapes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Enregistrement</h3>
              <p className="text-gray-600">
                Ajoutez chaque enfant avec sa photo de référence et le numéro WhatsApp des parents
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Reconnaissance</h3>
              <p className="text-gray-600">
                Téléchargez les photos du jour - l'IA identifie automatiquement chaque enfant
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-purple-600">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Envoi Automatique</h3>
              <p className="text-gray-600">
                Les photos sont instantanément envoyées aux parents concernés via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à Transformer Votre Crèche ?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Rejoignez la révolution numérique des établissements de garde d'enfants
          </p>
          <Button 
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 rounded-full"
          >
            Commencer Maintenant
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
