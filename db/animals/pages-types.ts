/**
 * One full specimen page per row:
 * [scientific name, subtitle en, subtitle id, description,
 *  facts "Label: value; …", parts "CODE:Label: detail / …", deep note, fun fact,
 *  quiz question en, id, answers en "right|wrong|wrong", id, discussion en, id]
 * Part codes place the marker on a right-facing picture: H head, U top, F front, B body, L legs, T tail.
 */
export type PageRow = [string, string, string, string, string, string, string, string, string, string, string, string, string, string];
