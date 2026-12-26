# What changed in the plans

The review covered entry and stair access, room connections, sleeping arrangements, the size of furniture, and the objects people need to reach. Seven homes received layout changes. The other homes retain their existing floor plans. The checks are in [navigation.homes](../test/navigation.homes.test.ts), [household](../test/household.test.ts), [site](../test/site.test.ts) and [toy](../test/toy.test.ts).

| Open the plan | Problem | Design |
| --- | --- | --- |
| [Aurora](http://127.0.0.1:5199/tour?home=aurora&view=floors) | Getting to the roof store meant stepping onto a roof membrane. | A glazed winter garden joins the store and sky lounge. The old planter sits outside the glazing, clear of the aisle. |
| [Hwang home](http://127.0.0.1:5199/tour?home=palnknoll&view=floors) | The garage and potting area were divided by a narrow gap. | Extend the bay by 160 mm, then add a connecting door beside the worktable. |
| [Nguyen home](http://127.0.0.1:5199/tour?home=modernhome-nora&view=floors) | Duc’s garage had no route through the living room wall. | Put a door at the clear end and move the art and Core out of the passage. |
| [Tuala cottage](http://127.0.0.1:5199/tour?home=flowerycottage&view=dollhouse) | The couple had a garage and no bedroom. | Use the garden side for a double bedroom and the drive side for laundry, boots and bikes. Keep access to the study and garden. |
| [Hollin Cross](http://127.0.0.1:5199/tour?home=bgfamily&view=floors) | The teenagers had a crib and a toddler bed. | Give Steve and Jean full-length beds in separate rooms upstairs. Keep John’s study and a spare daybed downstairs. |
| [Tesfaye loft](http://127.0.0.1:5199/tour?home=mirage&view=floors) | The spiral stair opened directly into Selam’s sleeping space. | A door separates her daybed and dresser from a shared writing desk and poetry shelf. |
| [Brennan farmhouse](http://127.0.0.1:5199/tour?home=seraphine&view=floors) | A nursery stood unused while two teenagers worked on a photo album. | A cased opening from the lounge leads to a workbench under the window, shelves and a print wall. |

In the cottage the breakfast table and both chairs also moved to the north window to give two people space to compare proofs in front of the easel. See [the adaptations](../scripts/lived-in.mjs).

The [terrain checks](../test/relief.test.ts) cover the seven landscape profiles, the ground around the foundation, the street, the bank of a lake and a hillside without a street. The height field is seeded by lot. Surface relief also feeds the width of material highlights as the camera moves.
