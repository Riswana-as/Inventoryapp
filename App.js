import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider, useDispatch } from "react-redux";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaProvider } from "react-native-safe-area-context";

import store from "./app/redux/store";
import HomeScreen from "./app/screens/HomeScreen";
import AddProductScreen from "./app/screens/AddProductScreen";
import ScanScreen from "./app/screens/ScanScreen";
import BillingScreen from "./app/screens/BillingScreen";
import CartScreen from "./app/screens/CartScreen";
import { getData, STORAGE_KEYS } from "./app/utils/storage";
import { setProducts } from "./app/redux/productSlice";
import { setCart } from "./app/redux/cartSlice";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unknown error" };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center bg-slate-50 px-6">
          <Text className="mb-2 text-xl font-extrabold text-red-600">App failed to render</Text>
          <Text className="text-center text-slate-700">{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const BillingStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: "#0f172a" },
      headerTintColor: "#f8fafc",
      headerTitleStyle: { fontWeight: "700" }
    }}
  >
    <Stack.Screen name="BillingMain" component={BillingScreen} options={{ title: "Billing" }} />
    <Stack.Screen name="Cart" component={CartScreen} />
  </Stack.Navigator>
);

const AppContent = () => {
  const dispatch = useDispatch();
  const [hydrating, setHydrating] = useState(true);

  useEffect(() => {
    const load = async () => {
      const savedProducts = await getData(STORAGE_KEYS.products, []);
      const savedCart = await getData(STORAGE_KEYS.cart, []);

      dispatch(setProducts(savedProducts));
      dispatch(setCart(savedCart));
      setHydrating(false);
    };

    load();
  }, [dispatch]);

  if (hydrating) {
    return (
      <View style={styles.centeredScreen} className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#4338ca" />
        <Text className="mt-3 text-slate-600 font-semibold">Loading inventory...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: "#4338ca",
          tabBarInactiveTintColor: "#64748b",
          tabBarStyle: {
            backgroundColor: "#ffffff",
            borderTopColor: "#e2e8f0",
            height: 64,
            paddingBottom: 8,
            paddingTop: 8
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "700"
          },
          tabBarIcon: ({ color, size }) => {
            const icons = {
              Home: "grid-outline",
              "Add Product": "add-circle-outline",
              Scan: "scan-outline",
              Billing: "receipt-outline"
            };

            return (
              <Ionicons
                name={icons[route.name] || "ellipse"}
                size={size}
                color={color}
              />
            );
          }
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Add Product" component={AddProductScreen} options={{ title: "Add" }} />
        <Tab.Screen name="Scan" component={ScanScreen} />
        <Tab.Screen name="Billing" component={BillingStack} options={{ headerShown: false }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1
  }
});
