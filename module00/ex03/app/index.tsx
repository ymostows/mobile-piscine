import * as math from 'mathjs';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function App() {

  const [expression, setExpression] = useState('0');
  const [result, setResult] = useState('0');

  const buttons = [
    ['AC', 'C', '', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=', '']
  ];

  const signs = ['+', '-', '*', '/'];

  const handlePress = (buttonValue: string) => {
    if (buttonValue === '') return;

    // 1. UNCOMMENTED: Required debug feature 
    console.log(`button pressed ${buttonValue}`);

    try {
      if (buttonValue === 'AC') {
        setExpression('0');
        setResult('0');
      } 
      else if (buttonValue === 'C') {
        // 2. FIX: Reset to '0' if the string becomes empty after slicing
        const newExp = expression.slice(0, -1);
        setExpression(newExp === '' ? '0' : newExp);
      } 
      else if (buttonValue === '=') {
        const evalResult = math.evaluate(expression);
        
        // 4. FIX: Handle division by zero returning Infinity 
        if (evalResult === Infinity || evalResult === -Infinity) {
          setResult('Error');
        } else {
          setResult(evalResult.toString());
        }
      } 
      else {
        // Handling the first character typing
        if (expression === '0') {
            if (buttonValue === '.') {
                setExpression('0.');
            } else if (signs.includes(buttonValue)) {
                // If the first thing typed is a minus, allow it for negative numbers 
                setExpression(buttonValue === '-' ? '-' : '0' + buttonValue);
            } else {
                setExpression(buttonValue); // Replaces '0' with the number typed
            }
        } 
        // 3. FIX: Handling consecutive signs
        else if (signs.includes(buttonValue) && signs.includes(expression[expression.length - 1])) {
            // If the user types '*' then '-', we allow it for negative numbers 
            if (buttonValue === '-' && expression[expression.length - 1] !== '-') {
                setExpression(expression + buttonValue);
            } else {
                // Otherwise, replace the last sign (e.g., typing '+' then '*' becomes '*')
                setExpression(expression.slice(0, -1) + buttonValue);
            }
        } 
        // Standard append
        else {
          setExpression(expression + buttonValue);
        }
      }
    } catch (error) {
      // Catches malformed strings like "5..2" or trailing signs when pressing "="
      setResult('Error');
    }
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
        <Text style={styles.expressionText}>{expression}</Text>
        <Text style={styles.resultText}>{result}</Text>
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