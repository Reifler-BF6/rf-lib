// ########################################################################################
// #region Rf-Lib
// Library functions used in all missions

// #region EventHandling
/**
 * Handling of button events for UI.
 */
export async function OnPlayerUIButtonEvent(eventPlayer: mod.Player, eventUIWidget: mod.UIWidget, eventUIButtonEvent: mod.UIButtonEvent) {
  let name = mod.GetUIWidgetName(eventUIWidget);

  /* All events except "buttonDown" do not seem to do anything? */
  if (mod.Equals(eventUIButtonEvent, mod.UIButtonEvent.ButtonDown)) {

    let widget = RfLib.UI.getEventComponent(name, eventPlayer);
    if (widget != null) {
      (widget as unknown as RfLib.UI.Components.I_ClickableComponent).fire_onClick?.();
    } else {
      RfLib.Log.log("OnPlayerUIButtonEvent()", "ButtonDown event on unknown button: \#; known buttons: \#", name, RfLib.UI.registeredEventComponents(eventPlayer));
    }
  }

  if (mod.Equals(eventUIButtonEvent, mod.UIButtonEvent.FocusIn)) {
    let widget = RfLib.UI.getEventComponent(name, eventPlayer);
    if (widget != null) {
      (widget as unknown as RfLib.UI.Components.ButtonComponent).fire_onFocused();
    } else {
      RfLib.Log.log("OnPlayerUIButtonEvent()", "FocusIn event on unknown button: \#; known buttons: \#", name, RfLib.UI.registeredEventComponents(eventPlayer));
    }
  }
  if (mod.Equals(eventUIButtonEvent, mod.UIButtonEvent.FocusOut)) {
    let widget = RfLib.UI.getEventComponent(name, eventPlayer);
    if (widget != null) {
      (widget as unknown as RfLib.UI.Components.ButtonComponent).fire_onFocusLost();
    } else {
      RfLib.Log.log("OnPlayerUIButtonEvent()", "FocusOut event on unknown button: \#; known buttons: \#", name, RfLib.UI.registeredEventComponents(eventPlayer));
    }
  }
  if (mod.Equals(eventUIButtonEvent, mod.UIButtonEvent.HoverIn)) {
    let widget = RfLib.UI.getEventComponent(name, eventPlayer);
    if (widget != null) {
      (widget as unknown as RfLib.UI.Components.ButtonComponent).fire_onHovered();
    } else {
      RfLib.Log.log("OnPlayerUIButtonEvent()", "HoverIn event on unknown button: \#; known buttons: \#", name, RfLib.UI.registeredEventComponents(eventPlayer));
    }
  }
  if (mod.Equals(eventUIButtonEvent, mod.UIButtonEvent.HoverOut)) {
    let widget = RfLib.UI.getEventComponent(name, eventPlayer);
    if (widget != null) {
      (widget as unknown as RfLib.UI.Components.ButtonComponent).fire_onHoverLost();
    } else {
      RfLib.Log.log("OnPlayerUIButtonEvent()", "HoverOut event on unknown button: \#; known buttons: \#", name, RfLib.UI.registeredEventComponents(eventPlayer));
    }
  }
}
// #endregion EventHandling

namespace RfLib {

  //#region Utility

  /**
   * Utility related to BF6 Mods
   */
  export namespace BfUtil {
    export interface Position2D {
      x: number
      y: number
    }

    export interface Position extends Position2D {
      z: number
    }

    export interface Size2D {
      w: number
      h: number
    }

    /**
     * Must be identical to mod.SoldierClass
     */
    export enum SoldierClass {
      Assault,
      Engineer,
      Support,
      Recon
    }

    export interface Bounds2D extends Position2D, Size2D { }

    /**
     * Creates a mod.Vector with 2 dimensions.
     */
    export function vec2(x: number, y: number): mod.Vector {
      return mod.CreateVector(x, y, 0);
    }

    /**
     * Creates a mod.Vector with 3 dimensions.
     */
    export function vec3(x: number, y: number, z: number): mod.Vector {
      return mod.CreateVector(x, y, z);
    }

    /** Creates a 3-dimensional position from a mod.Vector */
    export function fromVector(vec: mod.Vector): Position {
      return { x: mod.XComponentOf(vec), y: mod.YComponentOf(vec), z: mod.ZComponentOf(vec) };
    }

    /** Creates a 2-dimensional position from a mod.Vector */
    export function fromVector2D(vec: mod.Vector): Position2D {
      return { x: mod.XComponentOf(vec), y: mod.YComponentOf(vec) };
    }

    /** Creates a 2-dimensional size from a mod.Vector */
    export function fromVectorSize2D(vec: mod.Vector): Size2D {
      return { w: mod.XComponentOf(vec), h: mod.YComponentOf(vec) };
    }

    /**
     * Gets a RfLib Soldierclass for the given player
     */
    export function getPlayerClass(player: mod.Player): RfLib.BfUtil.SoldierClass {
      for (let i = 0; i < RfLib.BfUtil.SoldierClass.Support; i++) {
        let modClass = resolveSoldierClass(i);
        if (mod.IsSoldierClass(player, modClass)) return i;
      }
      return 0;
    }

    /**
     * Resolves a RfLib SoldierClass to a mod.SoldierClass
     */
    export function resolveSoldierClass(soldierClass: SoldierClass): mod.SoldierClass {
      if (soldierClass == SoldierClass.Assault) return mod.SoldierClass.Assault;
      if (soldierClass == SoldierClass.Engineer) return mod.SoldierClass.Engineer;
      if (soldierClass == SoldierClass.Support) return mod.SoldierClass.Support;
      if (soldierClass == SoldierClass.Recon) return mod.SoldierClass.Recon;
      return mod.SoldierClass.Assault
    }

    /**
     * Gets the first found human player.
     * If multiple human players exist the order and therefore first found player is undetermined.
     */
    export function getFirstHumanPlayer() {
      for (let i = 0; i < mod.CountOf(mod.AllPlayers()); i++) {
        let player = mod.ValueInArray(mod.AllPlayers(), i);

        // Ignore AI
        if (!mod.IsPlayerValid(player) || mod.GetSoldierState(player, mod.SoldierStateBool.IsAISoldier)) continue;

        return player;
      }
    }

    /**
     * Gets all human players in the game as array.
     */
    export function getAllHumanPlayers() {
      let players: mod.Player[] = [];

      for (let i = 0; i < mod.CountOf(mod.AllPlayers()); i++) {
        let player = mod.ValueInArray(mod.AllPlayers(), i);

        // Ignore AI
        if (!mod.IsPlayerValid(player) || mod.GetSoldierState(player, mod.SoldierStateBool.IsAISoldier)) continue;

        players.push(player);
      }
      return players;
    }

    /**
     * Runs the specified function for all human players.
     */
    export function doForAllHumanPlayers(func: (player: mod.Player) => void): void {
      getAllHumanPlayers().forEach(player => func(player));
    }

    /**
     * Tells the player to keep LOS to the given target player
     * Todo: Should move to AI and enable cancellation
     * @param interval 
     */
    export async function keepLosTo(player: mod.Player, target: mod.Player, interval: number = 1) {
      let pos = mod.GetSoldierState(target, mod.SoldierStateVector.GetPosition);

      // Extra behaviour for drivers
      // ToDo remove workaround in case they ever fix assigning a new behaviour for a driver
      let driver = mod.GetSoldierState(player, mod.SoldierStateBool.IsInVehicle) && mod.GetPlayerVehicleSeat(player) === 0;

      if (driver) {
        const vehicle = mod.GetVehicleFromPlayer(player)
        mod.ForcePlayerExitVehicle(player, vehicle)
        await mod.Wait(0)
        mod.ForcePlayerToSeat(player, vehicle, 0)
      }

      mod.AILOSMoveToBehavior(player, pos);

      await mod.Wait(interval);
      keepLosTo(player, target, interval);
    }
  }

  /**
   * Number utility functions
   */
  export namespace NumberUtil {
    /**
     * Returns a random number between min (inclusive) and max (inclusive), with the given amount of decimal places)
     */
    export function random(min: number, max: number, decimalPlaces: number) {
      return randomInt(min * (10 ** decimalPlaces), max * (10 ** decimalPlaces)) / (10 ** decimalPlaces);
    }

    /**
     * Returns a random integer between min (inclusive) and max (inclusive).
     */
    export function randomInt(min: number, max: number): number {
      min = Math.ceil(min);
      max = Math.floor(max);
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
        * Clamp the number to the given values, inclusive.
        */
    export function clampNumber(input: number, min: number, max: number): number {
      if (min == null) min = 0;
      if (max == null) max = Number.MAX_VALUE;

      return Math.min(Math.max(input, min), max);
    }
  }

  /**
   * String utility functions
   */
  export namespace StringUtil {
    /**
     * Returns true if the string is null, 0-length or consists only of whitespaces
     */
    export function isEmpty(input: string | any): boolean {
      if (input == null) return true;

      if (typeof input !== "string") input = input.toString();

      return input.replaceAll(" ", "").length <= 0;
    }
  }

  /**
   * Logging utility
   */
  export namespace Log {
    let lastLog = -1;

    /**
     * Generates readable strings from JS objects
     * Note that mod.Objects are obfuscated.
     */
    export function out(obj: any, nested = true): string {
      // Output null and undefined objects
      if (obj === null) return "null";
      if (obj === undefined) return "undefined";

      // Join array, if nested is enabled log() will be called for every object in the array
      if (Array.isArray(obj)) return "[" + (nested ? obj.map(o => out(o, nested)) : obj).join(", ") + "]";

      // Handling  for mod objects
      if (obj.toString && obj.toString() === "[Vector]") {
        return out(RfLib.BfUtil.fromVector(obj));
      }

      // Not an array and not an object, just return as string
      if (typeof obj !== "object") return obj.toString();

      // Handling for special objects, which are output separately
      let keys = Object.keys(obj);

      if (keys.length == 0) {
        return obj.toString?.() || "{empty}";
      }

      // Generic object handling
      let str = "{";
      for (let key of keys) {
        let val = obj[key];

        // Ignore constructor and functions
        if (key === "constructor") continue;
        if (typeof val === "function") continue;

        if (str.length > 1) str += "; ";

        str += key + "=";

        if (typeof val === "object") {
          if (nested) {
            str += out(val, nested);
          } else {
            str += "{" + Object.keys(val).length + "-keys}";
          }
        } else if (Array.isArray(val)) {
          str += "[" + (nested ? obj.map((o: any) => out(o, nested)) : obj).join(", ") + "]";
        } else {
          str += val;
        }
      }

      return str + "}";
    }

    /**
     * Logs the given messages, replacing instances of "\#" with the provided arguments
     */
    export function logDirect(message: String, ...args: any[]): void {
      if (args != undefined && args.length > 0) {
        let idx = -1;
        while ((idx = message.indexOf("\#", idx + 1)) >= 0) {
          let replace = args.length > 0 ? out(args.shift()) : "";
          message = message.substring(0, idx) + replace + message.substring(idx + 1);
        }
      }

      let lastTime = lastLog;
      lastLog = Date.now();
      let timeDifference = lastTime < 0 ? 0 : lastLog - lastTime;

      console.log(timeDifference + " " + message);
    }

    /**
     * If forPrefix is a non-null non-empty string, logs the message with the given arguments
     */
    export function log(forPrefix: string | null, message: string, ...args: any[]): void {
      if (!StringUtil.isEmpty(forPrefix)) {
        logDirect(forPrefix + ": " + message, ...args);
      }
    }

    /**
     * If condition is true, logs the message with the given arguments
     */
    export function logCnd(message: string, condition: boolean, ...args: any[]): void {
      if (condition) logDirect(message, ...args);
    }
  }

  /**
   * General utility functions
   */
  export namespace Util {

    export const Alphabet = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"];

    /** Assumes object to be given type T */
    export function mustBe<T>(arg: any): arg is T {
      return true;
    }

    /** Generic typeguard which resolves the arg to T, if predicate returns true */
    export function typeGuard<T extends ObjType, ObjType>(arg: ObjType | undefined | null, predicate: (arg: ObjType) => boolean): arg is T {
      if (arg == null) return false;
      return predicate(arg);
    }

    /**
     * Returns a random entry from the given array.
     */
    export function randomArrayEntry<T>(array: T[]): T | null {
      if (array == null || array.length == 0) return null;
      return array[Math.floor(Math.random() * array.length)];
    }

    /**
     * Returns a random numeric index based on the given array.
     */
    export function randomArrayIndex(array: any[]): number {
      if (array == null || array.length == 0) return -1;
      return Math.floor(Math.random() * array.length);
    }

    /**
     * Selects a specified amount of random entries from an array.
     * @param count How many elements to select. If allowDuplicate is false and the supplied array has less elements than this, only those elements are returned.
     * @param allowDuplicate If true, an entry can be selected multiple times
     * @returns as array
     */
    export function randomArrayEntries<T>(array: T[], count: number, allowDuplicate: boolean): T[] {
      let workArray = [...array];
      let result = [];
      while (result.length < count) {
        let index = randomArrayIndex(workArray);
        result.push(workArray[index]);

        if (!allowDuplicate) {
          workArray.splice(index, 1);
          if (workArray.length == 0) break;
        }
      }

      return result;
    }

    /**
     * Weighted options, where they key is the options name and the value is the weight of the respective option.
     * Weights are only relevant relative to each other and do not have to add up to 1. Two options with weights 0.5,1 and two other options with weights 1,2 behave the same.
     * The chance of one option being picked is: the options weight / sum of all weights
     * 
     * Examples: \
     * {optionA: 0.5, optionB: 0.5}: A=50%; B=50% \
     * {optionA: 0.5, optionB: 1}: A=33.334%; B=66.667% \
     * {optionA: 0.5, optionB: 0.25, optionC: 0.25}: A=50%; B=25%; C=25% \
     * {optionA: 0.5, optionB: 0.25, optionC: 0.25, optionD: 1}: A=25%; B=12.5%; C=12.5%; D=50%
     */
    export interface Weights {
      [key: string]: number
    }

    /**
     * Selects a weighted option from a weight object, returning the key.
     * @see Weights
     */
    export function selectWeighted(weights: Weights): string {
      let sum = 0;
      let accumulated = Object.values(weights).map((value => sum += value));

      let chance = NumberUtil.random(0, sum, 2);
      let index = accumulated.findIndex(val => chance <= val);
      return Object.keys(weights)[index];
    }

    /**
     * Combines the two given weight objects by multiplying matching options.
     * If options are not the same, options in only one Weights object will be present unchanged in the output.
     * @see Weights
     */
    export function weightsMultiply(weights1: Weights, weights2: Weights): Weights {
      let out: { [key: string | number]: number } = {};

      for (let key in weights1) {
        out[key] = weights1[key] * (weights2[key] == null ? 1 : weights2[key]);
      }
      for (let key in weights2) {
        if (out[key] == null) out[key] = weights2[key];
      }

      return out;
    }

    /**
     * Combines the two given weight objects by adding matching options together.
     * If options are not the same, options in only one Weights object will be present unchanged in the output.
     * @see Weights
     */
    export function weightsSum(weights1: { [key: string | number]: number }, weights2: { [key: string | number]: number }): { [key: string | number]: number } {
      let out: { [key: string | number]: number } = {};

      for (let key in weights1) {
        out[key] = weights1[key] + (weights2[key] == null ? 0 : weights2[key]);
      }
      for (let key in weights2) {
        if (out[key] == null) out[key] = weights2[key];
      }

      return out;
    }

    export function randomBool(chance = 0.5): boolean {
      return Math.random() < chance;
    }
  }

  /**
   * Utility for js objects
   */
  export namespace ObjectUtil {
    /**
     * Returns the first key of the given object where the value matches the predicate. Returns -1 if no matching value is found.
     * @see filter to get all matching keys
     */
    export function matchingKey<ValueType>(obj: { [key: string]: ValueType }, predicate: (value: ValueType) => boolean): string | number {
      if (obj == null) return -1;
      for (let key of Object.keys(obj)) {
        if (predicate(obj[key])) return key;
      }
      return -1;
    }

    /**
     * Filters the given object based on a predicate. Afterwards the object will only contain keys and values that match the predicate.
     * @see matchingKey to get the first matching key
     */
    export function filter<ValueType>(obj: { [key: string]: ValueType }, predicate: (value: ValueType) => boolean): void {
      if (obj == null) return;
      for (let key of Object.keys(obj)) {
        if (!predicate(obj[key])) delete obj[key];
      }
    }

    /**
     * Filters the given objects values based on a predicate. The resulting array will only contain values that match the predicate.
     */
    export function filterValues<ValueType>(obj: { [key: string]: ValueType }, predicate: (value: ValueType) => boolean): ValueType[] {
      if (obj == null) return [];
      let arr = [];
      for (let key of Object.keys(obj)) {
        if (predicate(obj[key])) arr.push(obj[key]);
      }
      return arr;
    }

    /**
     * Returns a filtered list of the keys of this object. Does not include nested keys for object values.
     */
    export function filterKeys<ValueType>(obj: { [key: string]: ValueType }, predicate: (value: ValueType) => boolean): string[] {
      if (obj == null) return [];
      return Object.keys(obj)
        .filter(key => predicate(obj[key]));
    }

    /**
     * Returns a sorted list of the keys of this object. Does not include nested keys for object values.
     */
    export function sortKeys<ValueType>(obj: { [key: string]: ValueType }, predicate: (a: ValueType, b: ValueType) => number): string[] {
      if (obj == null) return [];
      return Object.keys(obj)
        .sort((a, b) => predicate(obj[a], obj[b]));
    }
  }

  //#endregion Utility

  // #region Config Constants that can be used for tweaking

  export const UI_SCREEN_MARGIN = 100;
  export const UI_SCREEN_PADDING = 10;
  export const UI_SCREEN_WIDTH = 1920;
  export const UI_SCREEN_HEIGHT = 1080;

  export const UI_MENU_BG = BfUtil.vec3(0.25, 0.25, 0.25);
  export const UI_MENU_BG_ALPHA = 0.75;

  export const UI_BG = BfUtil.vec3(0.05, 0.05, 0.05);
  export const UI_BG_FOCUSED = BfUtil.vec3(0.25, 0.45, 0.45);
  export const UI_BG_HOVER = BfUtil.vec3(0.45, 0.75, 0.75);
  export const UI_FG = BfUtil.vec3(0.75, 0.75, 0.75);
  export const UI_FG_DISABLED = BfUtil.vec3(0.75, 0.75, 0.75);
  export const UI_FG_PRESSED = BfUtil.vec3(0.75, 0.75, 0.75);
  export const UI_FG_HOVER = BfUtil.vec3(0.75, 0.75, 0.75);
  export const UI_FG_FOCUS = BfUtil.vec3(0.75, 0.75, 0.75);

  export const UI_TEXT = 24;
  export const UI_TEXT_LABEL_SMALL = 30;
  export const UI_TEXT_LABEL = 40;
  export const UI_TEXT_SUBTITLE = 46;
  export const UI_TEXT_TITLE = 52;

  // #endregion Config

  // #region Const Constants which should not have to be changed

  export const UI_PREFIX_SEPARATOR = "::";
  export const UI_PREFIX_CLOSE = "CLOSE";
  export const UI_PREFIX_TITLE = "TITLE";

  // #endregion Const

  /**
   * Holds UI information and provides functions for storage and access.
   * All screens, components and uiWidgets are created per player, and as such must be stored per player
   */
  export namespace UI {
    /**
     * UI information per player.
     */
    export interface PlayerUI {
      screens: { [name: string]: Screens.Screen<Screens.ScreenConfiguration> }
      components: { [name: string]: Components.Component }
      eventComponents: { [name: string]: Components.Component }
    }

    let uis: { [playerId: number]: PlayerUI } = {};
    let globalScreens: { [name: string]: Screens.Screen<Screens.ScreenConfiguration> } = {};

    /**
     * Return existing screen for player. If no screen for the given name is found and constructor is provided, will construct the screen and then return it.
     * @param name Name of the screen, should be unique per player.
     * @param player Player this screen is for
     * @param constructor Constructor to create screen if it does not exist yet
     * @returns The existing or constructed screen, or null if screen is not found and no constructor is provided
     */
    export function getOrConstructScreen(name: string, player: mod.Player | null, constructor?: () => Screens.Screen<Screens.ScreenConfiguration>): Screens.Screen<Screens.ScreenConfiguration> | null {
      let existingScreen = UI.getScreen(name, player);
      if (existingScreen != undefined) {
        return existingScreen;
      }

      if (constructor != null) {
        let screen = constructor();
        UI.registerScreen(screen, player);
        return screen;
      }

      return null;
    }

    /**
     * Ensures data for the given player is created to prevent exceptions
     */
    function ensurePlayerData(playerId: number) {
      if (uis[playerId] == null) {
        uis[playerId] = {
          screens: {},
          components: {},
          eventComponents: {}
        };
      }
    }

    /**
     * Register a screen for the given player or globally. All screens should be registered.
     */
    export function registerScreen(screen: Screens.Screen<Screens.ScreenConfiguration>, player: mod.Player | null) {
      if (player != null) {
        let playerId = mod.GetObjId(player);
        ensurePlayerData(playerId);
        uis[playerId].screens[screen.getName()] = screen;
      } else {
        globalScreens[screen.getName()] = screen;
      }
    }

    /**
     * Registers a component; required to retrieve component later. Only possible if player is given, otherwise the component is ignored
     */
    export function registerComponent(component: Components.Component, player: mod.Player | null) {
      if (player != null) {
        let playerId = mod.GetObjId(player);
        ensurePlayerData(playerId);
        uis[playerId].components[component.getName()] = component;
      }
    }

    /**
     * Registers a component for eventhandling. Only required for components that have to be called on mod events.
     */
    export function registerEventComponent(component: Components.Component, player: mod.Player | null) {
      if (player != null) {
        let playerId = mod.GetObjId(player);
        ensurePlayerData(playerId);
        uis[playerId].eventComponents[component.getName()] = component;
      }
    }

    /**
     * Removes a previously registered component
     */
    export function removeEventComponent(component: string, player: mod.Player) {
      let playerId = mod.GetObjId(player);
      ensurePlayerData(playerId);

      if (uis[playerId].eventComponents[component]) delete uis[playerId].eventComponents[component];
    }

    /**
     * Get a named screen for the given player or from globals, or null if it can't be found
     */
    export function getScreen(name: string, player: mod.Player | null): Screens.Screen<Screens.ScreenConfiguration> | null {
      if (player) {
        let playerId = mod.GetObjId(player);
        if (uis[playerId] == null) {
          RfLib.Log.log("getScreen()", "Cannot getScreen \# for player \#; player has no UIs", name, playerId)
          return null;
        }

        if (uis[playerId].screens[name] == null) {
          RfLib.Log.log("getScreen()", "Cannot getScreen \# for player \#; player does not have screen, player screens: \#", name, playerId, Object.keys(uis[playerId].screens));
          return null;
        }

        return uis[playerId].screens[name];
      } else {
        if (globalScreens[name] == null) {
          RfLib.Log.log("getScreen()", "Cannot getScreen \# globally; screen does not exist, global screens: \#", name, Object.keys(globalScreens));
          return null;
        }
        return globalScreens[name];
      }
    }

    /**
     * Get component of given type by the given name and for the given player.
     */
    export function getComponent<T extends Components.Component>(name: string, player: mod.Player): T | null {
      let playerId = mod.GetObjId(player);
      if (uis[playerId] == null) {
        RfLib.Log.log("getComponent()", "Cannot getComponent \# for player \#; player has no UIs", name, playerId)
        return null;
      }

      if (uis[playerId].components[name] == null) {
        RfLib.Log.log("getComponent()", "Cannot getComponent \# for player \#; player does not have component, player components: \#", name, playerId, Object.keys(uis[playerId].components));
        return null;
      }

      return uis[playerId].components[name] as T;
    }

    /**
     * Get event component of given type by the given name and for the given player.
     * Only components registered for events with registerEventComponent() can be found this way.
     */
    export function getEventComponent<T extends Components.Component>(name: string, player: mod.Player): T | null {
      let playerId = mod.GetObjId(player);
      if (uis[playerId] == null) {
        RfLib.Log.log("getEventComponent()", "Cannot getEventComponent \# for player \#; player has no UIs", name, playerId)
        return null;
      }

      if (uis[playerId].eventComponents[name] == null) {
        RfLib.Log.log("getEventComponent()", "Cannot getComponent \# for player \#; player does not have component as event, player event components: \#", name, playerId, Object.keys(uis[playerId].eventComponents));
        return null;
      }

      return uis[playerId].eventComponents[name] as T;
    }

    /**
     * Gets list of registered event components for the given player
     */
    export function registeredEventComponents(player: mod.Player): string[] {
      let playerId = mod.GetObjId(player);
      if (uis[playerId] == null) {
        return [];
      }

      return Object.keys(uis[playerId].eventComponents);
    }

    /**
     * Closes the given screen for the given player, or all players respective globally if player is not specified.
     */
    export function closeScreen(name: string, player?: mod.Player): boolean {
      if (player != undefined) {

        // Close screen for one player
        let screen: Screens.Screen<Screens.ScreenConfiguration> | null = getScreen(name, player);
        if (screen != null) {
          screen.close();
          return true;
        }
        return false;
      } else {

        // Close globally
        if (globalScreens[name] != null) {
          globalScreens[name].close();
          return true;
        }

        // Close screen for all players
        let anyClosed = false;
        for (let player in uis) {
          if (uis[player].screens[name] != null) {
            uis[player].screens[name].close();
            anyClosed = true;
          }
        }
        return anyClosed;
      }
    }

    /**
     * Relative position of an element to another.
     * Note that this is dependent on the UiAnchor of the elements, the enum is correct for a Top-Left anchor.
     */
    export enum RelativePosition {
      TOP,
      RIGHT,
      BOTTOM,
      LEFT
    }

    export enum HorizontalAlign {
      Center, Left, Right
    }

    export enum VerticalAlign {
      Bottom, Middle, Top
    }


    export namespace Components {

      /**
       * Components are RfLib's implementation of UI.
       * They are named components for clear distinction to mod widgets. Mod widgets are single widgets, for example a button or text, while components are one element in the UI, like a number input that has a textwidget, two buttonwidgets and potentially a label.
       * Components must contain one uiWidget, which must be created by subclasses. For simple components this could be a Text or Button widget, while for complex components with subcomponents this is a container.
       * Components can have subcomponents, the parent of which should be the uiWidget of the component.
       */
      export abstract class Component {
        protected configuration: ComponentConfiguration;
        protected screen: Screens.Screen<Screens.ScreenConfiguration>;
        protected parent: mod.UIWidget;
        protected uiWidget!: mod.UIWidget;
        protected labelComponent: LabelComponent | null = null;
        protected subComponents: Component[] = [];

        constructor(config: ComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          this.configuration = this.setDefaults(config);
          this.verifyConfiguration(this.configuration);
          this.parent = parent == null ? screen.getRoot() : parent;
          this.screen = screen;

          this.beforeCreation();
          this.createWidget();
          this.registerWidget();
          this.createSubcomponents();

          if (this.configuration.label) this.doCreateLabel();

          this.afterCreation();
          UI.registerComponent(this, this.screen.getPlayer());
        }

        /**
         * Sets default value for optional configuration properties.
         * Should be overridden by all subclasses with their specific configuration types to ensure proper mapping.
         */
        protected setDefaults(config: ComponentConfigurationPartial): ComponentConfiguration {
          return {
            name: config.name,
            bounds: {
              x: config.bounds.x || 0,
              y: config.bounds.y || 0,
              w: config.bounds.w || 0,
              h: config.bounds.h || 0
            },
            anchor: config.anchor || mod.UIAnchor.TopLeft,
            enabled: config.enabled === false ? false : true,
            hidden: config.hidden,
            label: config.label
          }
        }

        protected verifyConfiguration(config: ComponentConfiguration) {
          if (config.bounds.w <= 0) {
            RfLib.Log.log("verifyConfiguration()", "Illegal bounds on \#; width is invalid: \#", config.name, config.bounds.w);
          }
          if (config.bounds.h <= 0) {
            RfLib.Log.log("verifyConfiguration()", "Illegal bounds on \#; height is invalid: \#", config.name, config.bounds.h);
          }
        }

        /**
         * Default implementation of widget creation which creates an empty container and assigns it as this.uiWidget.
         * Subclasses may override this function to create a different widget. Widget must use this.configuration.name as it's name.
         */
        protected createWidget() {
          mod.AddUIContainer(this.configuration.name, RfLib.BfUtil.vec2(this.configuration.bounds.x, this.configuration.bounds.y), RfLib.BfUtil.vec2(this.configuration.bounds.w, this.configuration.bounds.h), this.configuration.anchor, this.parent, this.configuration.hidden !== true, 0, BfUtil.vec3(0, 0, 0), 0, mod.UIBgFill.None, mod.UIDepth.AboveGameUI);
        }

        /**
         * Subclasses may override this function to create subcomponents. Default implementation is empty.
         */
        protected createSubcomponents() { }

        /**
         * Subclasses may override this function to execute code before creation of the component, for example setting default values.
         */
        protected beforeCreation() { }

        /**
         * Subclasses may override this function to execute code after creation of the component, for example event registration.
         */
        protected afterCreation() { }

        /**
         * Finds the widget created by createWidget() to register it as this.uiWidget, also sets up background
         */
        protected registerWidget() {
          let widget = mod.FindUIWidgetWithName(this.configuration.name, this.parent);
          if (widget == null) {
            RfLib.Log.log("registerWidget()", "Component without uiWidget created: \#; parent: \#", this.configuration.name, mod.GetUIWidgetName(this.parent));
          } else {
            this.uiWidget = widget;

            if (this.configuration.background != null) {
              mod.SetUIWidgetBgColor(this.uiWidget, this.configuration.background.color);
              mod.SetUIWidgetBgAlpha(this.uiWidget, this.configuration.background.alpha || 1);
              mod.SetUIWidgetBgFill(this.uiWidget, this.configuration.background.fill);
            }
          }
        }

        /**
         * Adds the component to subcomponent. Should always be called when components are created within others.
         */
        protected buildSubcomponent<T extends Component>(component: T): T {
          this.subComponents.push(component);
          return component;
        }

        /**
         * Name of this component. Widgets and subcomponent may have a different name.
         * For components with eventhandling-widgets, the component must have the same name as the widget.
         */
        getName() {
          return this.configuration.name;
        }

        /**
         * Position and size of this component.
         */
        getBounds() {
          return this.configuration.bounds;
        }

        /**
         * Anchor of this component.
         */
        getAnchor() {
          return this.configuration.anchor;
        }

        /**
         * Show or hide this component. Automatically applied to widget of this component.
         */
        setHidden(hidden: boolean) {
          this.configuration.hidden = hidden;

          if (this.uiWidget != null) mod.SetUIWidgetVisible(this.uiWidget, this.configuration.hidden !== true);
        }

        /**
         * Enable or disable this component. Automatically applied to widget of this component as well as any subcomponents.
         * Currently only buttons can be enabled or disabled.
         */
        setEnabled(enabled: boolean) {
          this.configuration.enabled = enabled;
          if (this.uiWidget != null) mod.SetUIButtonEnabled(this.uiWidget, this.configuration.enabled);

          for (let comp of this.subComponents) {
            comp.setEnabled(this.configuration.enabled);
          }
        }

        /**
         * Set new bounds and calls updateBounds() which moves component to new position in GUI.
         * Not automatically applied to subcomponents since they should be dependent on a container widget.
         * Subclasses may implement this function to apply additional behaviour to subcomponents.
         */
        setBounds(bounds: Partial<RfLib.BfUtil.Bounds2D>) {
          for (let key in bounds) {
            let val = bounds[key as keyof RfLib.BfUtil.Bounds2D];
            if (val == null) continue;
            this.configuration.bounds[key as keyof RfLib.BfUtil.Bounds2D] = val;
          }
          this.updateBounds();
        }

        /**
         * Updates widgets to reflect new bounds and anchor. Generally only needs to be called after bounds or anchor is changed.
         */
        protected updateBounds() {
          // Update widgets
          if (this.uiWidget != null) {
            Util.positionWidget(this.uiWidget, this.configuration.bounds);
            mod.SetUIWidgetAnchor(this.uiWidget, this.configuration.anchor);
          }

          // Refreshes position on label based on our new position
          if (this.labelComponent != null) this.labelComponent.setRelativePosition();
        }

        /**
         * Registers this component for events. During eventhandling it will be checked if an event is applicable to it (for example because it has a fire_onClick() function).
         * Component classes that are not registered are never checked even if they would include event handling.
         * Individual components shouldn't have to be registered during usage, as classes of eventcomponents register themselves automatically.
         */
        protected registerForEvents() {
          UI.registerEventComponent(this, this.screen.getPlayer());
        }

        /**
         * Removes this component by deleting it's widget and then also removes all subcomponents.
         */
        remove() {
          if (this.uiWidget != null) mod.DeleteUIWidget(this.uiWidget);
          let player = this.screen.getPlayer();
          if (player != null) UI.removeEventComponent(this.configuration.name, player);

          for (let comp of this.subComponents) {
            comp.remove();
          }
        }

        /**
         * Creates a label from the given configuration.
         * If there is an existing label it is replaced by the new label.
         */
        createLabel(configuration: LabelComponentConfigrationCreation) {
          this.configuration.label = configuration;
          this.doCreateLabel();
        }

        /**
         * Actually creates a label based on the config. Automatically called during create if a label configuration exists.
         */
        private doCreateLabel() {
          if (this.labelComponent) {
            this.labelComponent.remove();
          }

          if (this.configuration.label != null) {
            let labelConfig: LabelComponentConfiguration = {
              name: this.configuration.name + "_label",
              bounds: {
                x: 0,
                y: 0,
                w: this.configuration.label.labelsize.w,
                h: this.configuration.label.labelsize.h
              },
              anchor: mod.UIAnchor.TopLeft,
              labelPosition: this.configuration.label.position,
              margin: this.configuration.label.margin || 0,
              text: this.configuration.label.text,
              size: this.configuration.label.textsize || UI_TEXT_LABEL,
              textAnchor: mod.UIAnchor.TopLeft,
              enabled: true,
              hidden: this.configuration.hidden,
              label: undefined
            }
            this.labelComponent = new LabelComponent(labelConfig, this.screen, this, this.uiWidget);
          }
        }

        /**
         * Returns the label of this component.
         */
        getLabel(): LabelComponent | null {
          return this.labelComponent;
        }
      }
      export interface ComponentConfigurationPartial {
        name: string
        bounds: Partial<RfLib.BfUtil.Bounds2D>
        anchor?: mod.UIAnchor
        label?: LabelComponentConfigrationCreation
        hidden?: boolean
        enabled?: boolean
        background?: ComponentBackground
      }
      export interface ComponentConfiguration extends ComponentConfigurationPartial {
        bounds: RfLib.BfUtil.Bounds2D
        anchor: mod.UIAnchor
      }
      export interface ComponentBackground {
        fill: mod.UIBgFill,
        color: mod.Vector,
        alpha?: number
      }

      /**
       * A component that can be directly clicked on and must be handled during UI-Events. Implementors should call registerForEvents().
       * The onClick event is fired based on mod-UI-code whenever a widget with the same name as the component is clicked on.
       */
      export abstract class I_ClickableComponent {
        fire_onClick: (() => void) | undefined;
        abstract onClick(callback: () => void): void
      }

      /**
       * A component that has a value that may be changed. Saving the provided callback and later calling it during an event is done by the component itself.
       */
      export abstract class I_ChangeableComponent {
        abstract onChange(callback: (value: any, player: mod.Player | null) => void): void
      }

      /**
       * Container to position subcomponents.
       * If flex is enabled in configuration, will automatically place children alongside it's main axis (determined by flex.row)
       */
      export class ContainerComponent extends Component {
        protected declare configuration: ContainerComponentConfiguration;

        constructor(config: ContainerComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: ContainerComponentConfigurationPartial): ContainerComponentConfiguration {
          return {
            ...config,
            ...super.setDefaults(config),
            padding: config.padding || 0
          };
        }

        protected override afterCreation(): void {
          mod.SetUIWidgetPadding(this.uiWidget, this.configuration.padding);
        }

        addChild<T extends ComponentConfigurationPartial>(configuration: T, constructor: (configuration: T, screen: Screens.Screen<Screens.ScreenConfiguration>, parent: mod.UIWidget) => Component): Component {
          // Adjust position
          if (this.configuration.flex) {
            if (this.configuration.flex.row) {
              configuration.bounds.x = this.getNextPosition();
              if (configuration.bounds.h == 0) configuration.bounds.h = this.configuration.bounds.h - this.configuration.padding * 2;
              configuration.anchor = Util.setAnchorHorizontal(configuration.anchor || mod.UIAnchor.TopLeft, (this.configuration.flex.alignItems || FlexAlign.START) == FlexAlign.START ? HorizontalAlign.Left : HorizontalAlign.Right);
            } else {
              configuration.bounds.y = this.getNextPosition();
              if (configuration.bounds.w == 0) configuration.bounds.w = this.configuration.bounds.w - this.configuration.padding * 2;
              configuration.anchor = Util.setAnchorVertical(configuration.anchor || mod.UIAnchor.TopLeft, (this.configuration.flex.alignItems || FlexAlign.START) == FlexAlign.START ? VerticalAlign.Top : VerticalAlign.Bottom);
            }
          }

          return this.buildSubcomponent(constructor(configuration, this.screen, this.uiWidget));
        }

        private getNextPosition(): number {
          if (!this.configuration.flex) return 0;

          let pos = this.configuration.padding;
          for (let i = 0; i < this.subComponents.length; i++) {
            let child = this.subComponents[i];
            pos += this.configuration.flex.row ? child.getBounds().w : child.getBounds().h;
            pos += this.configuration.flex.gap || 0;
          }

          return pos;
        }
      }

      export interface ContainerComponentConfigrationExtension {
        flex?: {
          row?: boolean,
          gap?: number
          alignItems?: FlexAlign
        }
      }
      export interface ContainerComponentConfigurationPartial extends ComponentConfigurationPartial, ContainerComponentConfigrationExtension {
        padding?: number
      }
      export interface ContainerComponentConfiguration extends ComponentConfiguration, ContainerComponentConfigrationExtension {
        padding: number
      }
      enum FlexAlign {
        START, END
      }

      /**
       * Displays a text. Can be subclassed for more complex text configuration.
       */
      export class TextComponent extends Component {
        protected declare configuration: TextComponentConfigration;

        constructor(config: TextComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: TextComponentConfigurationPartial): TextComponentConfigration {
          return {
            ...config,
            ...super.setDefaults(config),
            text: config.text,
            textAnchor: config.textAnchor || mod.UIAnchor.TopLeft,
            size: config.size || UI_TEXT
          }
        }

        protected override createWidget(): void {
          mod.AddUIText(this.configuration.name, RfLib.BfUtil.vec2(this.configuration.bounds.x, this.configuration.bounds.y), RfLib.BfUtil.vec2(this.configuration.bounds.w, this.configuration.bounds.h), this.configuration.anchor, this.parent, this.configuration.hidden !== true, 0, BfUtil.vec3(0, 0, 0), 0, mod.UIBgFill.None, this.configuration.text, this.configuration.size, UI_FG, 1.0, this.configuration.textAnchor, mod.UIDepth.AboveGameUI);
        }

        /**
         * Updated the displayed text.
         */
        setText(text: mod.Message) {
          mod.SetUITextLabel(this.uiWidget, text);
        }
      }


      export interface TextComponentConfigurationExtension {
        text: mod.Message
        textAnchor?: mod.UIAnchor
        size?: number
      }
      export interface TextComponentConfigurationPartial extends ComponentConfigurationPartial, TextComponentConfigurationExtension { }
      export interface TextComponentConfigration extends ComponentConfiguration, TextComponentConfigurationExtension {
        textAnchor: mod.UIAnchor
        size: number
      }

      /**
       * Label to add to other components. Places text automatically in positional relation to component and is available for every component.
       */
      export class LabelComponent extends TextComponent {
        protected declare configuration: LabelComponentConfiguration;

        private forComponentBounds: RfLib.BfUtil.Bounds2D;

        constructor(configuration: LabelComponentConfiguration, screen: Screens.Screen<Screens.ScreenConfiguration>, forComponent: Component, parent?: mod.UIWidget | null) {
          super(configuration, screen, parent);

          this.forComponentBounds = forComponent.getBounds();
          this.positionFromRelative();
        }

        /**
         * Sets the position of the label based on it's relative position and the position of the component it is for
         */
        positionFromRelative() { // ToDo: Improve behaviour when anchor is not TopLeft
          switch (this.configuration.labelPosition) {
            case RelativePosition.TOP:
              this.configuration.anchor = mod.UIAnchor.BottomCenter;
              this.configuration.textAnchor = mod.UIAnchor.BottomCenter;
              this.configuration.bounds.x = 0;
              this.configuration.bounds.y = this.configuration.margin;
              break;
            case RelativePosition.RIGHT:
              this.configuration.anchor = mod.UIAnchor.CenterLeft;
              this.configuration.textAnchor = mod.UIAnchor.CenterLeft;
              this.configuration.bounds.x = this.forComponentBounds.w + this.configuration.margin;
              this.configuration.bounds.y = 0;
              break;
            case RelativePosition.BOTTOM:
              this.configuration.anchor = mod.UIAnchor.TopCenter;
              this.configuration.textAnchor = mod.UIAnchor.TopCenter;
              this.configuration.bounds.x = 0;
              this.configuration.bounds.y = this.forComponentBounds.h + this.configuration.margin;
              break;
            case RelativePosition.LEFT:
              this.configuration.anchor = mod.UIAnchor.CenterRight;
              this.configuration.textAnchor = mod.UIAnchor.CenterRight;
              this.configuration.bounds.x = this.configuration.margin;
              this.configuration.bounds.y = 0;
              break;
            default:
              this.configuration.labelPosition satisfies never;
          }
          this.updateBounds();
        }

        /*positionFromRelative() { // ToDo: Improve behaviour when anchor is not TopLeft
          switch (this.configuration.labelPosition) {
            case RelativePosition.TOP:
              this.configuration.anchor = mod.UIAnchor.BottomCenter;
              this.configuration.bounds.x = (this.forComponentBounds.x + this.forComponentBounds.w / 2) - (this.configuration.bounds.w / 2);
              this.configuration.bounds.y = this.forComponentBounds.y - this.configuration.bounds.h - this.configuration.margin;
              break;
            case RelativePosition.RIGHT:
              this.configuration.bounds.y = (this.forComponentBounds.y + this.forComponentBounds.h / 2) - this.configuration.bounds.h / 2;
              this.configuration.bounds.x = this.forComponentBounds.x + this.forComponentBounds.w + this.configuration.margin;
              break;
            case RelativePosition.BOTTOM:
              this.configuration.bounds.x = (this.forComponentBounds.x + this.forComponentBounds.w / 2) - (this.configuration.bounds.w / 2);
              this.configuration.bounds.y = this.forComponentBounds.y + this.forComponentBounds.h + this.configuration.margin;
              break;
            case RelativePosition.LEFT:
              this.configuration.bounds.y = (this.forComponentBounds.y + this.forComponentBounds.h / 2) - (this.configuration.bounds.h / 2);
              this.configuration.bounds.x = this.forComponentBounds.x - this.configuration.bounds.w - this.configuration.margin;
              break;
            default:
              this.configuration.labelPosition satisfies never;
          }
          this.updateBounds();
        }*/

        /**
         * Custom implementation of SetBounds which only sets the w and h value, then recalculates the x and y value based on the labels relative position.
         */
        override setBounds(bounds: RfLib.BfUtil.Bounds2D): void {
          this.configuration.bounds.w = bounds.w;
          this.configuration.bounds.h = bounds.h;
          this.positionFromRelative();
        }

        /**
         * Update relative position of this label. Automatically applied.
         */
        setRelativePosition(position?: RelativePosition) {
          if (position != null) this.configuration.labelPosition = position;
          this.positionFromRelative();
        }
      }
      export interface LabelComponentConfigrationCreation {
        labelsize: RfLib.BfUtil.Size2D
        text: mod.Message
        position: RelativePosition
        margin?: number
        textsize?: number
      }
      export interface LabelComponentConfigrationExtension {
        text: mod.Message
        labelPosition: RelativePosition
        margin: number
      }
      export interface LabelComponentConfiguration extends TextComponentConfigration, LabelComponentConfigrationExtension { }

      /**
       * Clickable button. Rather abstract because it always creates an empty button. Use DecoratedButton for a button with text or image.
       */
      export class ButtonComponent extends Component implements I_ClickableComponent {
        protected isFocused = false;
        protected isHovered = false;

        /**
         * Automatically fired when a UIWidget (Button) of the same name is clicked.
         * Should be set by calling onClick()
         */
        fire_onClick: (() => void) | undefined;

        protected override createWidget() {
          mod.AddUIButton(this.configuration.name, RfLib.BfUtil.vec2(this.configuration.bounds.x, this.configuration.bounds.y), RfLib.BfUtil.vec2(this.configuration.bounds.w, this.configuration.bounds.h), this.configuration.anchor, this.parent, true, 0, UI_BG, 0.75, mod.UIBgFill.Solid, this.configuration.enabled === true,
            UI_FG, 1.0, // Active
            UI_FG_DISABLED, 1.0, // Disabled
            UI_FG_PRESSED, 1.0, // Pressed
            UI_FG_HOVER, 1.0, // Hover
            UI_FG_FOCUS, 1.0,  // Focused
            mod.UIDepth.AboveGameUI);
        }

        protected override registerWidget() {
          super.registerWidget();
          mod.EnableUIButtonEvent(this.uiWidget, mod.UIButtonEvent.FocusIn, true);
          mod.EnableUIButtonEvent(this.uiWidget, mod.UIButtonEvent.FocusOut, true);
          mod.EnableUIButtonEvent(this.uiWidget, mod.UIButtonEvent.HoverIn, true);
          mod.EnableUIButtonEvent(this.uiWidget, mod.UIButtonEvent.HoverOut, true);
        }

        protected override afterCreation() {
          this.registerForEvents();
        }

        private setBackground() {
          if (this.isHovered) {
            mod.SetUIWidgetBgColor(this.uiWidget, UI_BG_HOVER);
          } else if (this.isFocused) {
            mod.SetUIWidgetBgColor(this.uiWidget, UI_BG_FOCUSED);
          } else {
            mod.SetUIWidgetBgColor(this.uiWidget, UI_BG);
          }
        }

        fire_onFocused() {
          this.isFocused = true;
          this.setBackground();
        }

        fire_onFocusLost() {
          this.isFocused = false;
          this.setBackground();
        }

        fire_onHovered() {
          this.isHovered = true;
          this.setBackground();
        }

        fire_onHoverLost() {
          this.isHovered = false;
          this.setBackground();
        }

        /**
         * Bind event to click on this button.
         */
        onClick(callback: () => void) {
          this.fire_onClick = callback;
        }
      }

      /**
       * Decorated button is a button with text or image over it.
       * This is a clickable component that fires events, but is not registered itself in the eventhandler because the button inside of it is registered already.
       * Why is this a separate component? A button widget cannot be the parent of another widget, so this component instead creates a container widget containing a ButtonComponent and Text- or ImageComponent
       */
      export class DecoratedButtonComponent extends Component implements I_ClickableComponent {
        protected declare configuration: DecoratedButtonComponentConfiguration;

        constructor(config: DecoratedButtonComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: DecoratedButtonComponentConfigurationPartial): DecoratedButtonComponentConfiguration {
          return {
            ...config,
            ...super.setDefaults(config)
          };
        }

        private buttonComponent!: ButtonComponent;
        private textComponent: TextComponent | null = null;

        fire_onClick: (() => void) | undefined;

        protected override createSubcomponents() {
          // Add button itself
          this.buttonComponent = this.buildSubcomponent(new ButtonComponent({
            name: this.configuration.name + "_button",
            bounds: {
              x: 0,
              y: 0,
              w: this.configuration.bounds.w,
              h: this.configuration.bounds.h
            },
            enabled: this.configuration.enabled
          }, this.screen, this.uiWidget));
          this.buttonComponent.onClick(() => { if (this.fire_onClick != null) this.fire_onClick() });

          if (this.configuration.text) {
            this.textComponent = this.buildSubcomponent(new TextComponent({
              name: this.configuration.name + "_text",
              bounds: {
                x: 0,
                y: 0,
                w: this.configuration.bounds.w,
                h: this.configuration.bounds.h
              },
              text: this.configuration.text.text,
              size: UI_TEXT_LABEL,
              textAnchor: this.configuration.text.textAnchor
            }, this.screen, this.uiWidget));
          }


          if (this.configuration.image) {
            // ToDo
          }
        }

        /**
         * Bind event to click on this button.
         */
        onClick(callback: () => void) {
          this.fire_onClick = callback;
        }

        /**
         * Update text if this buttons configuration includes a text
         */
        setText(text: mod.Message) {
          if (this.textComponent) this.textComponent.setText(text);
        }
      }

      export interface DecoratedButtonComponentConfigurationExtension {
        text?: {
          text: mod.Message
          textAnchor: mod.UIAnchor
        }
        image?: {
          image: mod.UIImageType
        }
      }
      export interface DecoratedButtonComponentConfigurationPartial extends ComponentConfigurationPartial, DecoratedButtonComponentConfigurationExtension { }
      export interface DecoratedButtonComponentConfiguration extends ComponentConfiguration, DecoratedButtonComponentConfigurationExtension { }

      /**
       * Button that behaves as a checkbox (because there is not checkbox widget)
       */
      export class CheckboxButtonComponent extends Component implements I_ChangeableComponent {
        protected declare configuration: CheckboxButtonComponentConfiguration;

        private valueComponent!: TextComponent;
        private buttonComponent!: ButtonComponent;
        private checked: boolean | undefined;

        constructor(config: CheckboxButtonComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: CheckboxButtonComponentConfigurationPartial): CheckboxButtonComponentConfiguration {
          return {
            ...config,
            ...super.setDefaults(config),
            checked: config.checked
          }
        }

        /**
         * Fired when this checkbox' value changes
         */
        private fire_onChange: ((checked: boolean, player: mod.Player | null) => void) | null = null;

        protected override beforeCreation(): void {
          this.checked = this.configuration.checked;
        }

        protected override createSubcomponents(): void {
          this.buttonComponent = this.buildSubcomponent(new ButtonComponent({
            name: this.configuration.name + "_click",
            bounds: {
              x: 0,
              y: 0,
              w: this.configuration.bounds.w,
              h: this.configuration.bounds.h
            },
            enabled: this.configuration.enabled
          }, this.screen, this.uiWidget));

          this.buttonComponent.onClick(() => {
            this.toggle(true);
          });

          this.valueComponent = this.buildSubcomponent(new TextComponent({
            name: this.configuration.name + "_value",
            bounds: this.getValueComponentBounds(),
            text: mod.Message("rflib.ui.checkbox"),
            size: this.configuration.bounds.w - 4,
            textAnchor: mod.UIAnchor.Center,
            hidden: this.checked !== true
          }, this.screen, this.uiWidget));
        }

        private getValueComponentBounds(): RfLib.BfUtil.Bounds2D {
          return {
            x: 2,
            y: 2,
            w: this.configuration.bounds.w - 4,
            h: this.configuration.bounds.h - 4
          };
        }

        /**
         * Sets value of the checkbox without firing event.
         * @param fireEvent If true, onChange event will be fired
         */
        setValue(checked: boolean, fireEvent: boolean = false) {
          this.checked = checked;
          this.valueComponent.setHidden(!(this.checked));

          if (fireEvent && this.fire_onChange) this.fire_onChange(this.checked, this.screen.getPlayer());
        }

        /**
         * Sets new bounds which are also applied to the value component
         */
        setBounds(bounds: RfLib.BfUtil.Bounds2D): void {
          super.setBounds(bounds);
          this.valueComponent.setBounds(this.getValueComponentBounds());
        }

        /**
         * Toggle the value between true and false
         * @param fireEvent If true, onChange event will be fired
         */
        toggle(fireEvent: boolean = false) {
          this.setValue(this.checked === true ? false : true, fireEvent);
        }

        /**
         * Wether the value is currently true or false
         */
        isChecked(): boolean {
          return this.checked === true;
        }

        /**
         * Change event which is fired when the checkbox is changed
         */
        public onChange(callback: (checked: boolean, player: mod.Player | null) => void) {
          this.fire_onChange = callback;
        }
      }
      export interface CheckboxButtonComponentConfigurationExtension {
        checked: boolean
      }
      export interface CheckboxButtonComponentConfigurationPartial extends ComponentConfigurationPartial, CheckboxButtonComponentConfigurationExtension { }
      export interface CheckboxButtonComponentConfiguration extends ComponentConfiguration, CheckboxButtonComponentConfigurationExtension { }

      /**
       * Component for numeric value input
       */
      export class NumberInputComponent extends Component implements I_ChangeableComponent {
        protected declare configuration: NumberInputComponentConfiguration;
        protected value: number | undefined;

        protected valueComponent!: TextComponent;
        protected increaseComponent!: DecoratedButtonComponent;
        protected decreaseComponent!: DecoratedButtonComponent;

        constructor(config: NumberInputComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: NumberInputComponentConfigurationPartial): NumberInputComponentConfiguration {
          return {
            ...config,
            ...super.setDefaults(config),
            displayType: config.displayType || NumberInputComponentDisplayType.ABOVE
          }
        }

        protected override beforeCreation(): void {
          this.value = this.configuration.initialValue;
        }

        /**
         * Set value, respecting bounds. onChange event is fired if value is different.
         * @param fireEvent If true, onChange event will be fired
         */
        setValue(value: number, fireEvent: boolean = false) {
          if (this.configuration.upperLimit != null && value > this.configuration.upperLimit) {
            if (this.configuration.loop === true) {
              let limit = 50;
              while (value > this.configuration.upperLimit) {
                value -= this.configuration.upperLimit + 1;

                limit--;
                if (limit <= 0) {
                  value = this.configuration.upperLimit;
                  break;
                }
              }
            } else {
              value = this.configuration.upperLimit;
            }
          }
          if (this.configuration.lowerLimit != null && value < this.configuration.lowerLimit) {
            if (this.configuration.loop === true) {
              let limit = 50;
              while (value < this.configuration.lowerLimit) {
                value += (this.configuration.upperLimit || 0) + 1;

                limit--;
                if (limit <= 0) {
                  value = this.configuration.lowerLimit;
                  break;
                }
              }
            } else {
              value = this.configuration.lowerLimit;
            }
          }
          if (this.value === value) {
            return;
          }

          this.value = value;
          this.updateText();
          if (fireEvent && this.fire_onChange) this.fire_onChange(this.value, this.screen.getPlayer());
        }

        protected override afterCreation(): void {
          this.updateText();
        }

        /**
         * Change value by the given amount and fire onChange event
         * @param fireEvent If true, onChange event will be fired
         */
        changeValue(amount: number = 1, fireEvent: boolean = false) {
          this.setValue((this.value || 0) + amount, fireEvent);
        }

        /**
         * Reset value to the initial value provided with the configuration
         * @param fireEvent If true, onChange event will be fired
         */
        resetValue(fireEvent: boolean = false) {
          this.setValue(this.configuration.initialValue || 0, fireEvent);
        }

        /**
         * Get current value
         */
        getValue(): number | undefined {
          return this.value;
        }

        /**
           * Called when decrease button is clicked
           */
        protected increase(): void {
          this.changeValue(1, true);
        }
        /**
           * Called when increase button is clicked
           */
        protected decrease(): void {
          this.changeValue(-1, true);
        }

        protected updateText(): void {
          this.valueComponent.setText(mod.Message("rflib.replaceOnly", this.value || 0));
        }

        protected override createSubcomponents(): void {
          this.valueComponent = this.buildSubcomponent(new TextComponent({
            name: this.configuration.name + "_value",
            bounds: this.getValueBounds(),
            text: mod.Message("rflib.ui.button.subtract"),
            size: this.configuration.bounds.h,
            textAnchor: mod.UIAnchor.Center
          }, this.screen, this.uiWidget));

          this.decreaseComponent = this.buildSubcomponent(new DecoratedButtonComponent({
            name: this.configuration.name + "_subtract",
            bounds: this.getSubtractButtonBounds(),
            text: {
              text: mod.Message("rflib.ui.button.subtract"),
              textAnchor: mod.UIAnchor.Center
            },
            enabled: this.configuration.enabled
          }, this.screen, this.uiWidget));
          this.decreaseComponent.onClick(() => this.decrease());

          this.increaseComponent = this.buildSubcomponent(new DecoratedButtonComponent({
            name: this.configuration.name + "_add",
            bounds: this.getAddButtonBounds(),
            text: {
              text: mod.Message("rflib.ui.button.add"),
              textAnchor: mod.UIAnchor.Center
            },
            enabled: this.configuration.enabled
          }, this.screen, this.uiWidget));
          this.increaseComponent.onClick(() => this.increase());
        }

        /**
         * Fired when this inputs value changes
         */
        protected fire_onChange: ((value: number, player: mod.Player | null) => void) | null = null;

        /**
         * Change event which is fired when the value is changed
         */
        onChange(callback: (value: number, player: mod.Player | null) => void): void {
          this.fire_onChange = callback;
        }

        /**
         * Sets new bounds which are also applied to the subcomponents
         */
        setBounds(bounds: RfLib.BfUtil.Bounds2D): void {
          super.setBounds(bounds);
          this.valueComponent.setBounds(this.getValueBounds());
          this.decreaseComponent.setBounds(this.getSubtractButtonBounds());
          this.increaseComponent.setBounds(this.getAddButtonBounds());
        }
        /**
         * Creates adjusted bounds for add button
         */
        private getAddButtonBounds(): RfLib.BfUtil.Bounds2D {
          switch (this.configuration.displayType) {
            case NumberInputComponentDisplayType.ABOVE:
              return {
                x: this.configuration.bounds.w * 0.6,
                y: 0,
                w: this.configuration.bounds.w * 0.4,
                h: this.configuration.bounds.h * 0.4
              };
            case NumberInputComponentDisplayType.BELOW:
              return {
                x: this.configuration.bounds.w * 0.6,
                y: this.configuration.bounds.h * 0.6,
                w: this.configuration.bounds.w * 0.4,
                h: this.configuration.bounds.h * 0.4
              };
            case NumberInputComponentDisplayType.LEFT_RIGHT:
              return {
                x: this.configuration.bounds.w - (UI_TEXT_LABEL + 4),
                y: 0,
                w: UI_TEXT_LABEL,
                h: this.configuration.bounds.h
              };
          }
        }

        /**
         * Creates adjusted bounds for subtract button
         */
        private getSubtractButtonBounds(): RfLib.BfUtil.Bounds2D {
          switch (this.configuration.displayType) {
            case NumberInputComponentDisplayType.ABOVE:
              return {
                x: 0,
                y: 0,
                w: this.configuration.bounds.w * 0.4,
                h: this.configuration.bounds.h * 0.4
              };
            case NumberInputComponentDisplayType.BELOW:
              return {
                x: 0,
                y: this.configuration.bounds.h * 0.6,
                w: this.configuration.bounds.w * 0.4,
                h: this.configuration.bounds.h * 0.4
              };
            case NumberInputComponentDisplayType.LEFT_RIGHT:
              return {
                x: 0,
                y: 0,
                w: UI_TEXT_LABEL,
                h: this.configuration.bounds.h
              };
          }
        }

        /**
         * Creates adjusted bounds for value
         */
        private getValueBounds(): RfLib.BfUtil.Bounds2D {
          switch (this.configuration.displayType) {
            case NumberInputComponentDisplayType.ABOVE:
              return {
                x: 0,
                y: this.configuration.bounds.h * 0.4,
                w: this.configuration.bounds.w,
                h: this.configuration.bounds.h * 0.6
              };
            case NumberInputComponentDisplayType.BELOW:
              return {
                x: 0,
                y: 0,
                w: this.configuration.bounds.w,
                h: this.configuration.bounds.h * 0.6
              };
            case NumberInputComponentDisplayType.LEFT_RIGHT:
              return {
                x: UI_TEXT_LABEL,
                y: 0,
                w: this.configuration.bounds.w - ((UI_TEXT_LABEL) * 2),
                h: this.configuration.bounds.h
              };
          }
        }
      }
      export interface NumberInputComponentConfigurationExtension {
        displayType?: NumberInputComponentDisplayType
        initialValue?: number
        upperLimit?: number
        lowerLimit?: number
        loop?: boolean
      }
      export interface NumberInputComponentConfigurationPartial extends ComponentConfigurationPartial, NumberInputComponentConfigurationExtension { }
      export interface NumberInputComponentConfiguration extends ComponentConfiguration, NumberInputComponentConfigurationExtension {
        displayType: NumberInputComponentDisplayType
      }
      export enum NumberInputComponentDisplayType {
        ABOVE,
        BELOW,
        LEFT_RIGHT
      }

      /**
       * A enum value input, which can be increased or decreased by buttons. Textinput is currently not supported by bf.
       * Values must be added to strings.json with prefix enumvalue.
       */
      export class EnumInputComponent extends NumberInputComponent {
        declare protected configuration: EnumInputComponentConfiguration;

        constructor(config: EnumInputComponentConfigurationPartial, screen: Screens.Screen<Screens.ScreenConfiguration>, parent?: mod.UIWidget | null) {
          super(config, screen, parent);
        }

        protected override setDefaults(config: EnumInputComponentConfigurationPartial): EnumInputComponentConfiguration {
          return {
            ...config,
            ...super.setDefaults(config)
          }
        }

        protected override beforeCreation(): void {
          this.value = this.configuration.initialValue;
          this.configuration.lowerLimit = 0;
          this.configuration.upperLimit = this.configuration.options.length - 1;
        }

        protected override updateText(): void {
          this.valueComponent.setText(mod.Message("enumvalue." + this.configuration.options[this.value || 0]));
        }
      }
      export interface EnumInputComponentConfigurationExtension extends NumberInputComponentConfigurationExtension {
        options: string[]
      }
      export interface EnumInputComponentConfigurationPartial extends NumberInputComponentConfigurationPartial, EnumInputComponentConfigurationExtension { }
      export interface EnumInputComponentConfiguration extends NumberInputComponentConfiguration, EnumInputComponentConfigurationExtension {
        displayType: NumberInputComponentDisplayType
      }
    }

    /**
     * RfLibs implementation of UI Screens
     */
    export namespace Screens {
      /**
       * Base class for UI screens that can be opened and closed.
       */
      export class Screen<T extends ScreenConfiguration> {
        protected configuration: T;
        protected isOpen: boolean = false;
        protected player: mod.Player | null;
        protected rootWidget!: mod.UIWidget;

        protected openCondition?: () => boolean;

        constructor(configuration: T, player: mod.Player | null) {
          this.configuration = configuration;
          this.player = player;

          this.setDefaults();
          this.createRootWidget();
        }

        protected createRootWidget() {
          if (this.player != null) {
            mod.AddUIContainer(this.configuration.name + RfLib.UI_PREFIX_SEPARATOR + mod.GetObjId(this.player), RfLib.BfUtil.vec2(this.configuration.bounds?.x || 0, this.configuration.bounds?.y || 0), RfLib.BfUtil.vec2(this.configuration.bounds?.w || UI_SCREEN_WIDTH, this.configuration.bounds?.h || UI_SCREEN_WIDTH), this.configuration.anchor);
            this.rootWidget = mod.FindUIWidgetWithName(this.configuration.name + RfLib.UI_PREFIX_SEPARATOR + mod.GetObjId(this.player));
            mod.SetUIWidgetDepth(this.rootWidget, mod.UIDepth.AboveGameUI);
          } else {
            mod.AddUIContainer(this.configuration.name, RfLib.BfUtil.vec2(this.configuration.bounds?.x || 0, this.configuration.bounds?.y || 0), RfLib.BfUtil.vec2(this.configuration.bounds?.w || UI_SCREEN_WIDTH, this.configuration.bounds?.h || UI_SCREEN_WIDTH), this.configuration.anchor);
            this.rootWidget = mod.FindUIWidgetWithName(this.configuration.name);
            mod.SetUIWidgetDepth(this.rootWidget, mod.UIDepth.AboveGameUI);
          }
          mod.SetUIWidgetBgFill(this.rootWidget, mod.UIBgFill.None);

          if (this.configuration.padding != null) mod.SetUIWidgetPadding(this.rootWidget, this.configuration.padding);
        }

        protected setDefaults() {
          if (this.configuration.bounds == null) {
            this.configuration.bounds = {
              x: 0,
              y: 0,
              w: UI_SCREEN_WIDTH,
              h: UI_SCREEN_HEIGHT
            }
          }
        }

        /**
         * Set condition for opening screen. Screen will not open if condition returns false
         */
        setOpenCondition(cond?: () => boolean) {
          this.openCondition = cond;
        }

        /**
         * Name of screen
         */
        getName() {
          return this.configuration.name;
        }

        /**
         * Root widget which should hold all other widgets inside of components on this screen
         */
        getRoot() {
          return this.rootWidget;
        }

        /**
         * Player this screen is for
         */
        getPlayer() {
          return this.player;
        }

        /**
         * Returns the inner size of this screen, which is it's size minus the padding
         */
        innerSize(): RfLib.BfUtil.Size2D {
          return {
            w: (this.configuration.bounds?.w || 0) - (this.configuration.padding || 0) * 2,
            h: (this.configuration.bounds?.h || 0) - (this.configuration.padding || 0) * 2,
          }
        }

        /**
         * Opens this screen if it is currently closed
         */
        open() {
          if (this.isOpen) return;
          if (this.onOpen()) {
            this.isOpen = true;
            mod.SetUIWidgetVisible(this.rootWidget, true);
          }
        }

        /**
         * Closes this screen if it is currently open
         */
        close() {
          if (!this.isOpen) return;
          if (this.onClose()) {
            this.isOpen = false;
            mod.SetUIWidgetVisible(this.rootWidget, false);
          }
        }

        /**
         * Called when this screen opens. Opening is prevented if this function returns false.
         */
        protected onOpen(): boolean {
          return this.openCondition == null || this.openCondition();
        }

        /**
         * Called when this screen closes. Closing is prevented if this function returns false.
         */
        protected onClose(): boolean {
          return true;
        }
      }
      export interface ScreenConfiguration {
        name: string,
        bounds?: BfUtil.Bounds2D,
        anchor: mod.UIAnchor
        padding?: number
      }

      /**
       * Screen taking up the entire display (minus margins)
       */
      export class FullmenuScreen extends Screen<FullmenuScreenConfiguration> {
        constructor(configuration: FullmenuScreenConfiguration, player: mod.Player) {
          super(configuration, player);

          // Title
          new Components.TextComponent({
            name: UI_PREFIX_TITLE + UI_PREFIX_SEPARATOR + this.configuration.name,
            bounds: {
              x: 0,
              y: 0,
              w: 800,
              h: UI_TEXT_TITLE
            },
            text: this.configuration.title,
            size: UI_TEXT_TITLE
          }, this, this.rootWidget);

          // Close button
          new Components.DecoratedButtonComponent({
            enabled: true,
            anchor: mod.UIAnchor.TopRight,
            name: UI_PREFIX_CLOSE + UI_PREFIX_SEPARATOR + this.configuration.name,
            bounds: {
              x: 0,
              y: 0,
              w: 140,
              h: 50
            },
            text: {
              text: mod.Message("rflib.ui.close"),
              textAnchor: mod.UIAnchor.Center
            }
          }, this, this.rootWidget).onClick(() => this.close());
        }

        protected override createRootWidget() {
          super.createRootWidget();

          mod.SetUIWidgetBgColor(this.rootWidget, UI_MENU_BG);
          mod.SetUIWidgetBgAlpha(this.rootWidget, UI_MENU_BG_ALPHA);
          mod.SetUIWidgetBgFill(this.rootWidget, mod.UIBgFill.Solid);
        }

        protected override setDefaults() {
          if (this.configuration.bounds == null) {
            this.configuration.bounds = {
              x: UI_SCREEN_MARGIN,
              y: UI_SCREEN_MARGIN,
              w: UI_SCREEN_WIDTH - UI_SCREEN_MARGIN * 2,
              h: UI_SCREEN_HEIGHT - UI_SCREEN_MARGIN * 2
            }
          }

          if (this.configuration.padding == null) this.configuration.padding = UI_SCREEN_PADDING;
        }

        protected override onOpen(): boolean {
          if (!super.onOpen()) return false;

          mod.EnableUIInputMode(true, this.player!);
          return true;
        }

        protected override onClose(): boolean {
          mod.EnableUIInputMode(false, this.player!);
          return true;
        }
      }
      interface FullmenuScreenConfiguration extends ScreenConfiguration {
        title: mod.Message
      }
    }

    /**
     * Utility for UI
     */
    export namespace Util {

      /**
       * Updates widget position and size based on provided bounds
       */
      export function positionWidget(widget: mod.UIWidget, bounds: RfLib.BfUtil.Bounds2D) {
        mod.SetUIWidgetPosition(widget, RfLib.BfUtil.vec2(bounds.x, bounds.y));
        mod.SetUIWidgetSize(widget, RfLib.BfUtil.vec2(bounds.w, bounds.h));
      }

      export function createAnchor(vertical: VerticalAlign, horizontal: HorizontalAlign): mod.UIAnchor {
        // Stupid implementation because mod objects behave weird and not even mod.GreaterThanEqualTo works with them
        switch (vertical) {
          case VerticalAlign.Bottom:
            switch (horizontal) {
              case HorizontalAlign.Center:
                return mod.UIAnchor.BottomCenter;
              case HorizontalAlign.Left:
                return mod.UIAnchor.BottomLeft;
              case HorizontalAlign.Right:
                return mod.UIAnchor.BottomRight;
            }
          case VerticalAlign.Middle:
            switch (horizontal) {
              case HorizontalAlign.Center:
                return mod.UIAnchor.Center;
              case HorizontalAlign.Left:
                return mod.UIAnchor.CenterLeft;
              case HorizontalAlign.Right:
                return mod.UIAnchor.CenterRight;
            }
          case VerticalAlign.Top:
            switch (horizontal) {
              case HorizontalAlign.Center:
                return mod.UIAnchor.TopCenter;
              case HorizontalAlign.Left:
                return mod.UIAnchor.TopLeft;
              case HorizontalAlign.Right:
                return mod.UIAnchor.TopRight;
            }
        }
      }

      /**
       * Returns the vertical alignment of the given anchor
       */
      export function getAnchorVertical(anchor: mod.UIAnchor): VerticalAlign {
        // Stupid implementation because mod objects behave weird and not even mod.GreaterThanEqualTo works with them
        if (mod.Equals(anchor, mod.UIAnchor.BottomCenter) || mod.Equals(anchor, mod.UIAnchor.BottomLeft) || mod.Equals(anchor, mod.UIAnchor.BottomRight)) return VerticalAlign.Bottom;
        if (mod.Equals(anchor, mod.UIAnchor.Center) || mod.Equals(anchor, mod.UIAnchor.CenterLeft) || mod.Equals(anchor, mod.UIAnchor.CenterRight)) return VerticalAlign.Middle;
        return VerticalAlign.Top;
      }

      /**
       * Sets the vertical alignment on an anchor while preserving the horizontal alignment
       */
      export function setAnchorVertical(anchor: mod.UIAnchor, align: VerticalAlign): mod.UIAnchor {
        if (getAnchorVertical(anchor) == align) return anchor;
        return createAnchor(align, getAnchorHorizontal(anchor));
      }

      /**
       * Returns the horizontal alignment of the given anchor
       */
      export function getAnchorHorizontal(anchor: mod.UIAnchor): HorizontalAlign {
        // Stupid implementation because mod objects behave weird and not even mod.GreaterThanEqualTo works with them
        if (mod.Equals(anchor, mod.UIAnchor.BottomCenter) || mod.Equals(anchor, mod.UIAnchor.Center) || mod.Equals(anchor, mod.UIAnchor.TopCenter)) return HorizontalAlign.Center;
        if (mod.Equals(anchor, mod.UIAnchor.BottomLeft) || mod.Equals(anchor, mod.UIAnchor.CenterLeft) || mod.Equals(anchor, mod.UIAnchor.TopLeft)) return HorizontalAlign.Left;
        return HorizontalAlign.Right;
      }

      /**
       * Sets the horizotnal alignment on an anchor while preserving the vertical alignment
       */
      export function setAnchorHorizontal(anchor: mod.UIAnchor, align: HorizontalAlign): mod.UIAnchor {
        if (getAnchorHorizontal(anchor) == align) return anchor;
        return createAnchor(getAnchorVertical(anchor), align);
      }
    }
  }
}

// #endregion Rf-Lib
// ########################################################################################