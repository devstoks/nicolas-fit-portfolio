import EditedImage from "../EditedImage/EditedImage";

import "./PageBackground.css";

function PageBackground({
    background,
    editParams = null,
}) {
    /*
     * O componente antigo recebia:
     *
     * background="url(...)"
     *
     * Agora também aceitamos a URL pura
     * para poder utilizar EditedImage.
     */

    const getUrlFromBackground =
        (value) => {
            if (!value) {
                return "";
            }

            if (
                typeof value !==
                "string"
            ) {
                return "";
            }

            /*
             * Caso continue chegando como:
             *
             * url(http://...)
             *
             * extraímos a URL.
             */

            const match =
                value.match(
                    /^url\(["']?(.*?)["']?\)$/
                );

            if (match) {
                return match[1];
            }

            return value;
        };

    const imageUrl =
        getUrlFromBackground(
            background
        );

    return (
        <div className="page-background">
            <div className="page-background-image">
                {imageUrl && (
                    <EditedImage
                        src={imageUrl}
                        alt=""
                        editParams={
                            editParams
                        }
                        className="page-background-edited-image"
                        draggable={false}
                    />
                )}
            </div>

            <div className="page-background-gradient" />
        </div>
    );
}

export default PageBackground;