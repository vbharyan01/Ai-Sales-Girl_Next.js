import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword,
  createUserWithEmailAndPassword as firebaseCreateUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User as FirebaseUser
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { authAPI } from "./api";

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// Safe localStorage access
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    }
  },
  removeItem: (key: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  }
};

export const signInWithGoogle = async (): Promise<AuthUser> => {
  try {
    console.log("=== STARTING GOOGLE SIGN-IN PROCESS ===");
    console.log("Auth object:", auth);
    console.log("Google provider:", googleProvider);
    
    // Try popup first
    try {
      console.log("Attempting popup sign-in...");
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Sign-in result:", result);
      
      const user = result.user;
      console.log("Firebase user:", user);

      // Convert Firebase user to our app's user format
      const authUser: AuthUser = {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      };
      console.log("Converted auth user:", authUser);

      // Send user data to our Next.js API to create/update user
      console.log("Calling createOrUpdateUser...");
      await createOrUpdateUser(authUser);
      console.log("User created/updated successfully");

      return authUser;
    } catch (popupError: any) {
      console.log("Popup failed, trying redirect:", popupError.code);
      
      // If popup fails (usually due to popup blocker), try redirect
      if (popupError.code === 'auth/popup-blocked' || popupError.code === 'auth/popup-closed-by-user') {
        console.log("Using redirect method...");
        await signInWithRedirect(auth, googleProvider);
        // The redirect will happen, so we won't reach the return statement
        // The user will be redirected back and we'll handle the result in the auth state listener
        throw new Error("Redirecting to Google...");
      }
      
      // If it's not a popup-related error, re-throw
      throw popupError;
    }
  } catch (error) {
    console.error("=== GOOGLE SIGN-IN ERROR ===");
    console.error("Error object:", error);
    console.error("Error details:", {
      code: (error as any).code,
      message: (error as any).message,
      email: (error as any).email,
      credential: (error as any).credential
    });
    throw error;
  }
};

export const signInWithEmailAndPassword = async (email: string, password: string): Promise<AuthUser> => {
  try {
    const result = await firebaseSignInWithEmailAndPassword(auth, email, password);
    const user = result.user;

    // Convert Firebase user to our app's user format
    const authUser: AuthUser = {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL
    };

    // Send user data to our Next.js API to create/update user
    await createOrUpdateUser(authUser);

    return authUser;
  } catch (error) {
    console.error("Email sign-in error:", error);
    throw error;
  }
};

export const createUserWithEmailAndPassword = async (email: string, password: string): Promise<AuthUser> => {
  try {
    const result = await firebaseCreateUserWithEmailAndPassword(auth, email, password);
    const user = result.user;

    // Convert Firebase user to our app's user format
    const authUser: AuthUser = {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL
    };

    // Send user data to our Next.js API to create/update user
    await createOrUpdateUser(authUser);

    return authUser;
  } catch (error) {
    console.error("Email sign-up error:", error);
    throw error;
  }
};

export const signOut = async (): Promise<void> => {
  try {
    console.log("=== SIGNING OUT USER ===");
    
    // First clear local storage
    safeLocalStorage.removeItem("auth_token");
    safeLocalStorage.removeItem("firebase_user");
    console.log("Local storage cleared");
    
    // Then sign out from Firebase
    await firebaseSignOut(auth);
    console.log("Firebase sign-out completed");
    
    // Force a small delay to ensure state is cleared
    await new Promise(resolve => setTimeout(resolve, 100));
    
    console.log("=== SIGN OUT COMPLETED ===");
  } catch (error) {
    console.error("Sign-out error:", error);
    // Even if Firebase sign-out fails, clear local storage
    safeLocalStorage.removeItem("auth_token");
    safeLocalStorage.removeItem("firebase_user");
    throw error;
  }
};

export const getCurrentUser = (): FirebaseUser | null => {
  return auth.currentUser;
};

// Force clear all authentication state (useful for debugging)
export const forceClearAuthState = (): void => {
  console.log("=== FORCE CLEARING AUTH STATE ===");
  
  // Clear local storage
  safeLocalStorage.removeItem("auth_token");
  safeLocalStorage.removeItem("firebase_user");
  
  // Clear any Firebase auth state
  if (auth.currentUser) {
    console.log("Current user found, signing out...");
    firebaseSignOut(auth);
  }
  
  console.log("Auth state force cleared");
};

// Check for redirect results (for when popup fails and redirect is used)
export const checkRedirectResult = async (): Promise<AuthUser | null> => {
  try {
    console.log("Checking for redirect result...");
    const result = await getRedirectResult(auth);
    
    if (result) {
      console.log("Redirect result found:", result);
      const user = result.user;
      
      // Convert Firebase user to our app's user format
      const authUser: AuthUser = {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      };
      
      // Send user data to our Next.js API to create/update user
      await createOrUpdateUser(authUser);
      
      return authUser;
    } else {
      console.log("No redirect result found");
      return null;
    }
  } catch (error) {
    console.error("Error checking redirect result:", error);
    return null;
  }
};

// Helper function to create or update user in our Next.js API
const createOrUpdateUser = async (user: AuthUser): Promise<void> => {
  try {
    console.log("Creating/updating user in API:", user);
    
    const response = await authAPI.createOrUpdateUser({
      uid: user.id,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
    });

    console.log("API response status:", response.status);
    console.log("API response ok:", response.ok);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API error response:", errorText);
      throw new Error(`Failed to create/update user in API: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log("API response data:", data);

    // Store the authentication token safely
    if (data.token) {
      safeLocalStorage.setItem("auth_token", data.token);
      safeLocalStorage.setItem("firebase_user", JSON.stringify(user));
      console.log("Stored auth token and user data");
    } else {
      console.warn("No token received from API");
    }
  } catch (error) {
    console.error("API user creation error:", error);
    throw error;
  }
};

// Listen for auth state changes
if (typeof window !== 'undefined') {
  console.log("Setting up Firebase auth state listener...");
  auth.onAuthStateChanged((user) => {
    console.log("=== FIREBASE AUTH STATE CHANGED ===");
    console.log("User object:", user);
    console.log("Auth state changed:", user ? "User signed in" : "User signed out");
    
    if (user) {
      // User is signed in
      const userData = {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      };
      console.log("Storing user data:", userData);
      safeLocalStorage.setItem("firebase_user", JSON.stringify(userData));
      console.log("User data stored in localStorage");
    } else {
      // User is signed out
      console.log("Clearing user data from auth state listener");
      safeLocalStorage.removeItem("firebase_user");
      safeLocalStorage.removeItem("auth_token");
      console.log("User data cleared from localStorage");
      
      // Force a page reload to ensure clean state (optional, but helps with state issues)
      // Uncomment the next line if you continue to have issues
      // window.location.reload();
    }
    console.log("=== AUTH STATE CHANGE COMPLETED ===");
  });
}
