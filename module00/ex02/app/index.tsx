import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView } from 'react-native';

export default function App() {
  // La disposition classique d'une calculatrice en 5 lignes
  const buttons = [
    ['AC', 'C', '', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=', '']
  ];

  const handlePress = (buttonValue: string) => {
    // Si la case est vide, on ne fait rien
    if (buttonValue === '') return;
    
    // Le debug demandé par l'exercice
    console.log(`button pressed ${buttonValue}`);
  };

  return (
      <View style={styles.container}>
      {/* 1. L'APP BAR */}
      <View style={styles.appBar}>
        <Text style={styles.appBarText}>Calculator</Text>
      </View>

      {/* 2. L'ÉCRAN D'AFFICHAGE */}
      <View style={styles.displayArea}>
        {/* L'exercice demande d'afficher "0" pour l'instant */}
        <Text style={styles.expressionText}>0</Text>
        <Text style={styles.resultText}>0</Text>
      </View>

      {/* 3. LE PAVÉ NUMÉRIQUE */}
      <View style={styles.keypadArea}>
        {buttons.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((btn, btnIndex) => (
              <TouchableOpacity 
                key={btnIndex} 
                style={[styles.button, btn === '' && styles.emptyButton]} 
                onPress={() => handlePress(btn)}
                disabled={btn === ''} // Désactive le clic sur les cases vides
              >
                <Text style={styles.buttonText}>{btn}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#202020', // Un fond sombre type calculatrice
  },
  appBar: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#333333',
  },
  appBarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  displayArea: {
    flex: 1, // Prend l'espace restant en haut
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 20,
    backgroundColor: '#202020',
  },
  expressionText: {
    color: '#888',
    fontSize: 30,
    marginBottom: 10,
  },
  resultText: {
    color: '#fff',
    fontSize: 50,
    fontWeight: 'bold',
  },
  keypadArea: {
    flex: 2, // Prend 2 fois plus de place que l'affichage
    backgroundColor: '#333333',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  button: {
    flex: 1, // Chaque bouton prend exactement la même largeur
    backgroundColor: '#444',
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40, // Boutons arrondis
  },
  emptyButton: {
    backgroundColor: 'transparent', // Rend les boutons vides invisibles
  },
  buttonText: {
    color: '#fff',
    fontSize: 24,
  }
});