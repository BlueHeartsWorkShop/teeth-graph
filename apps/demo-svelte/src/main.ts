import { mount } from "svelte";
import App from "./App.svelte";
import "@blueheartsworkshop/teeth-graph-svelte/styles.css";
import "./styles.css";

mount(App, { target: document.getElementById("app") ?? document.body });
