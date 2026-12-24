import { useTranslation } from "react-i18next";
import { CfwResult } from "../../../api/cfwApi";
import { useTeddyCloud } from "../../../provider/TeddyCloudProvider";
import { NotificationTypeEnum } from "../../../types/teddyCloudNotificationTypes";
import { cfwMessage } from "../cfwMessages";

/** a notification for the result of an action on the Box update page; without a success text
 * only a failure is reported */
export const useNotify = () => {
    const { t } = useTranslation();
    const { addNotification } = useTeddyCloud();
    return (result: CfwResult, failure: string, success?: string) => {
        const title = result.ok ? success : failure;
        if (!title) return;
        addNotification(
            !result.ok
                ? NotificationTypeEnum.Error
                : // assigned, but the box will not get it (update off, rolled back)
                  result.message.startsWith("assigned, but")
                  ? NotificationTypeEnum.Warning
                  : NotificationTypeEnum.Success,
            title,
            cfwMessage(t, result.message),
            t("cfw.update.navigationTitle"),
        );
    };
};
