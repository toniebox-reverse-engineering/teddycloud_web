import { UploadFile } from "antd";

export interface MyUploadFile<T = any> extends UploadFile<T> {
    file?: File;
}
