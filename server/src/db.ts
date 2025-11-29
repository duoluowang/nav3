import Datastore from "@seald-io/nedb";
import path from "path";
import { DATA_DIR } from "./config";

export const users = new Datastore<any>({ filename: path.join(DATA_DIR, "users.db"), autoload: true, timestampData: false });
export const categories = new Datastore<any>({ filename: path.join(DATA_DIR, "categories.db"), autoload: true, timestampData: false });
export const links = new Datastore<any>({ filename: path.join(DATA_DIR, "links.db"), autoload: true, timestampData: false });

users.ensureIndex({ fieldName: "username", unique: true });
categories.ensureIndex({ fieldName: "user_id" });
links.ensureIndex({ fieldName: "user_id" });
links.ensureIndex({ fieldName: "category_id" });
